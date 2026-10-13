import logging
import time

from fastapi import Depends, Request
from redis.asyncio import Redis
from redis.exceptions import RedisError

from app.auth import Principal, authenticate
from app.errors import ProblemError

log = logging.getLogger("ratelimit")
WINDOW_SECONDS = 60


async def rate_limited(request: Request, principal: Principal = Depends(authenticate)) -> Principal:
    """Fixed-window per-tenant limiter on Valkey. Fails open (with a warning) if Valkey is down."""
    redis: Redis = request.app.state.redis
    limit: int = request.app.state.settings.rate_limit_per_minute
    window = int(time.time()) // WINDOW_SECONDS
    key = f"ai:rl:{principal.tenant_id}:{window}"
    try:
        async with redis.pipeline(transaction=True) as pipe:
            pipe.incr(key)
            pipe.expire(key, WINDOW_SECONDS * 2)
            count, _ = await pipe.execute()
    except RedisError:
        log.warning("rate limiter unavailable, allowing request")
        return principal
    if count > limit:
        retry = WINDOW_SECONDS - int(time.time()) % WINDOW_SECONDS
        raise ProblemError(429, f"Rate limit of {limit}/min exceeded", headers={"Retry-After": str(retry)})
    return principal
