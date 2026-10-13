import hashlib
import hmac
import time
from dataclasses import dataclass
from typing import Protocol

import httpx
from fastapi import Request

from app.errors import ProblemError


@dataclass(frozen=True)
class Principal:
    tenant_id: str
    user_id: str | None
    via: str  # "session" | "service"


class SessionVerifier(Protocol):
    async def verify(self, cookie: str) -> Principal: ...


class BetterAuthVerifier:
    """Verifies a browser session by forwarding the caller's Cookie to Better Auth's get-session.

    Results (including negatives) are cached for a short TTL keyed by sha256(cookie), so a burst of
    requests costs one upstream call. In-process cache: with N replicas you get at most N calls per TTL.
    """

    MAX_ENTRIES = 2048

    def __init__(self, base_url: str, ttl: float, client: httpx.AsyncClient | None = None) -> None:
        self._url = base_url.rstrip("/") + "/get-session"
        self._ttl = ttl
        self._client = client or httpx.AsyncClient(timeout=5.0, trust_env=False)  # internal hop: ignore proxy env
        self._cache: dict[str, tuple[float, Principal | ProblemError]] = {}

    async def verify(self, cookie: str) -> Principal:
        key = hashlib.sha256(cookie.encode()).hexdigest()
        hit = self._cache.get(key)
        if hit and hit[0] > time.monotonic():
            result = hit[1]
        else:
            result = await self._fetch(cookie)
            if self._ttl > 0:
                if len(self._cache) >= self.MAX_ENTRIES:
                    self._cache.clear()
                self._cache[key] = (time.monotonic() + self._ttl, result)
        if isinstance(result, ProblemError):
            raise result
        return result

    async def _fetch(self, cookie: str) -> Principal | ProblemError:
        try:
            res = await self._client.get(self._url, headers={"cookie": cookie, "accept": "application/json"})
        except httpx.HTTPError as exc:
            raise ProblemError(502, "Auth service unreachable") from exc
        if res.status_code >= 500:
            raise ProblemError(502, "Auth service error")
        data = res.json() if res.status_code == 200 and res.content else None
        if not data or not data.get("session") or not data.get("user"):
            return ProblemError(401, "Missing or invalid session")
        tenant = data["session"].get("activeOrganizationId")
        if not tenant:
            return ProblemError(403, "No active organization: select one before using this service")
        return Principal(tenant_id=str(tenant), user_id=str(data["user"]["id"]), via="session")

    async def aclose(self) -> None:
        await self._client.aclose()


async def authenticate(request: Request) -> Principal:
    """FastAPI dependency. Service token (internal calls) wins over cookie sessions."""
    headers = request.headers
    token = headers.get("x-service-token")
    if token is not None:
        expected = request.app.state.settings.service_token
        if expected is None or not hmac.compare_digest(token.encode(), expected.get_secret_value().encode()):
            raise ProblemError(401, "Invalid service token")
        tenant = (headers.get("x-tenant-id") or "").strip()
        if not tenant or len(tenant) > 128:
            raise ProblemError(403, "X-Tenant-Id is required with a service token")
        principal = Principal(tenant_id=tenant, user_id=None, via="service")
    else:
        cookie = headers.get("cookie")
        if not cookie:
            raise ProblemError(401, "Missing session")
        principal = await request.app.state.verifier.verify(cookie)
    request.state.principal = principal
    return principal
