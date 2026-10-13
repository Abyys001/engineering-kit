import logging
import re
import time
import uuid
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from redis.asyncio import Redis
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.agent import build_agent
from app.auth import BetterAuthVerifier
from app.config import Settings, get_settings
from app.db import create_pool
from app.embeddings import build_embeddings
from app.errors import ProblemError, problem_body
from app.logging import configure_logging, request_id_var
from app.routes import chat, documents, health, search

log = logging.getLogger("http")
_REQUEST_ID = re.compile(r"^[A-Za-z0-9._-]{1,128}$")
PROBLEM = "application/problem+json"


def _problem(request: Request, status: int, **kw: object) -> JSONResponse:
    headers = kw.pop("headers", None) or {}
    body = problem_body(status, instance=request.url.path, request_id=getattr(request.state, "request_id", None), **kw)  # type: ignore[arg-type]
    return JSONResponse(body, status_code=status, media_type=PROBLEM, headers=headers)


def create_app(settings: Settings | None = None) -> FastAPI:
    s = settings or get_settings()
    configure_logging(s.log_level)

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        app.state.pool = await create_pool(s.ai_database_app_url)
        app.state.redis = Redis.from_url(s.redis_url)
        # Tests replace these on app.state before the first request.
        app.state.verifier = BetterAuthVerifier(s.auth_base_url, s.session_cache_ttl_seconds)
        app.state.embeddings = build_embeddings(s)
        app.state.agent = build_agent(s)
        try:
            yield
        finally:
            await app.state.verifier.aclose()
            await app.state.redis.aclose()
            await app.state.pool.close()

    app = FastAPI(title="ai-service", version="0.1.0", lifespan=lifespan)
    app.state.settings = s

    if s.web_origin:
        app.add_middleware(CORSMiddleware, allow_origins=[s.web_origin], allow_credentials=True,
                           allow_methods=["*"], allow_headers=["*"], expose_headers=["x-request-id"])

    @app.middleware("http")
    async def request_context(request: Request, call_next):  # type: ignore[no-untyped-def]
        inbound = request.headers.get("x-request-id", "")
        rid = inbound if _REQUEST_ID.match(inbound) else uuid.uuid4().hex
        request.state.request_id = rid
        token = request_id_var.set(rid)
        started = time.perf_counter()
        try:
            # Reject oversized bodies by declared length before reading them (413 problem).
            declared = request.headers.get("content-length")
            if declared and declared.isdigit() and int(declared) > s.max_document_chars * 4 + 4096:
                response: Response = _problem(request, 413, detail="Request body too large")
            else:
                response = await call_next(request)
        except Exception as exc:  # noqa: BLE001 - last resort; never leak internals
            log.error("unhandled error", exc_info=exc)
            response = _problem(request, 500)
        response.headers["x-request-id"] = rid
        # Metadata only: never log bodies, prompts or document content.
        log.info("request", extra={"method": request.method, "path": request.url.path,
                                   "status": response.status_code, "ms": round((time.perf_counter() - started) * 1000, 1)})
        request_id_var.reset(token)
        return response

    @app.exception_handler(ProblemError)
    async def _problem_error(request: Request, exc: ProblemError) -> JSONResponse:
        return _problem(request, exc.status, detail=exc.detail, type_=exc.type, errors=exc.errors, headers=exc.headers)

    @app.exception_handler(StarletteHTTPException)
    async def _http_error(request: Request, exc: StarletteHTTPException) -> JSONResponse:
        return _problem(request, exc.status_code, detail=exc.detail if isinstance(exc.detail, str) else None)

    @app.exception_handler(RequestValidationError)
    async def _validation_error(request: Request, exc: RequestValidationError) -> JSONResponse:
        errors = [{"path": ".".join(str(p) for p in e["loc"][1:]), "message": e["msg"], "code": e["type"]} for e in exc.errors()]
        return _problem(request, 422, type_="https://kit.dev/problems/validation", errors=errors)

    for r in (health.router, documents.router, search.router, chat.router):
        app.include_router(r)
    return app
