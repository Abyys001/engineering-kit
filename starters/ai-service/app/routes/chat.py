import json
import logging
from collections.abc import AsyncIterator

from fastapi import APIRouter, Depends, Request
from fastapi.responses import StreamingResponse

from app.agent import ChatDeps
from app.auth import Principal
from app.errors import ProblemError
from app.ratelimit import rate_limited
from app.schemas import ChatIn, ChatOut

router = APIRouter(prefix="/chat", tags=["chat"])
log = logging.getLogger("chat")


def _deps(request: Request, p: Principal) -> ChatDeps:
    a = request.app.state
    return ChatDeps(pool=a.pool, tenant_id=p.tenant_id, embeddings=a.embeddings)


@router.post("", response_model=ChatOut)
async def chat(body: ChatIn, request: Request, p: Principal = Depends(rate_limited)) -> ChatOut:
    deps = _deps(request, p)
    try:
        result = await request.app.state.agent.run(body.message, deps=deps)
    except Exception as exc:
        log.error("agent run failed", exc_info=exc)  # never log the prompt
        raise ProblemError(502, "Model provider error") from exc
    return ChatOut(answer=result.output, citations=deps.citations())


def _sse(event: str, data: object) -> str:
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"


@router.post("/stream")
async def chat_stream(body: ChatIn, request: Request, p: Principal = Depends(rate_limited)) -> StreamingResponse:
    """SSE: `delta` {text} events, then one `done` {citations} (or `error` {detail})."""
    deps = _deps(request, p)
    agent = request.app.state.agent

    async def events() -> AsyncIterator[str]:
        try:
            async with agent.run_stream(body.message, deps=deps) as run:
                async for text in run.stream_text(delta=True):
                    yield _sse("delta", {"text": text})
            yield _sse("done", {"citations": [c.model_dump(mode="json") for c in deps.citations()]})
        except Exception as exc:  # noqa: BLE001 - headers are already sent; report in-band
            log.error("agent stream failed", exc_info=exc)
            yield _sse("error", {"detail": "Model provider error"})

    return StreamingResponse(
        events(), media_type="text/event-stream", headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"}
    )
