import httpx
import pytest

from app.auth import BetterAuthVerifier
from app.errors import ProblemError


def verifier(payload, calls: list[httpx.Request], status: int = 200) -> BetterAuthVerifier:
    def handler(req: httpx.Request) -> httpx.Response:
        calls.append(req)
        return httpx.Response(status, json=payload)

    return BetterAuthVerifier("http://auth/api/auth", 30, httpx.AsyncClient(transport=httpx.MockTransport(handler)))


async def test_session_maps_active_org_to_tenant_and_caches():
    calls: list[httpx.Request] = []
    v = verifier({"session": {"activeOrganizationId": "org_1"}, "user": {"id": "u1"}}, calls)
    p = await v.verify("better-auth.session_token=abc")
    assert (p.tenant_id, p.user_id, p.via) == ("org_1", "u1", "session")
    await v.verify("better-auth.session_token=abc")
    assert len(calls) == 1 and calls[0].headers["cookie"] == "better-auth.session_token=abc"
    assert calls[0].url.path == "/api/auth/get-session"


@pytest.mark.parametrize(("payload", "status"), [(None, 200), ({"session": {"activeOrganizationId": "o"}, "user": None}, 200)])
async def test_null_session_is_401(payload, status):
    with pytest.raises(ProblemError) as e:
        await verifier(payload, []).verify("c=1")
    assert e.value.status == 401


async def test_no_active_org_is_403():
    with pytest.raises(ProblemError) as e:
        await verifier({"session": {"activeOrganizationId": None}, "user": {"id": "u"}}, []).verify("c=1")
    assert e.value.status == 403
