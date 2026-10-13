from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

router = APIRouter(tags=["health"])


@router.get("/health")
async def health(request: Request) -> JSONResponse:
    checks: dict[str, str] = {}
    try:
        async with request.app.state.pool.acquire() as conn:
            await conn.fetchval("select 1")
        checks["db"] = "ok"
    except Exception:  # noqa: BLE001 - health must report, not raise
        checks["db"] = "down"
    try:
        await request.app.state.redis.ping()
        checks["valkey"] = "ok"
    except Exception:  # noqa: BLE001
        checks["valkey"] = "down"
    ok = all(v == "ok" for v in checks.values())
    return JSONResponse({"status": "ok" if ok else "degraded", **checks}, status_code=200 if ok else 503)
