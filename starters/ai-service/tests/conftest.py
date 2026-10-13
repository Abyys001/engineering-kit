import os
import uuid
from collections.abc import AsyncIterator

# Offline by construction: set before app modules read settings.
os.environ["AI_MOCK_MODE"] = "true"
os.environ.setdefault("NO_PROXY", "localhost,127.0.0.1,::1")
os.environ.setdefault("no_proxy", os.environ["NO_PROXY"])
os.environ.setdefault("DATABASE_URL", "postgres://app:app@localhost:5442/app")
os.environ.setdefault("AI_DATABASE_APP_URL", "postgres://ai_user:ai_user@localhost:5442/app")
os.environ.setdefault("REDIS_URL", "redis://localhost:6380")

import asyncpg  # noqa: E402
import httpx  # noqa: E402
import pytest  # noqa: E402
import pytest_asyncio  # noqa: E402
from pgvector.asyncpg import register_vector  # noqa: E402

from app.auth import Principal  # noqa: E402
from app.config import Settings  # noqa: E402
from app.errors import ProblemError  # noqa: E402
from app.main import create_app  # noqa: E402
from app.migrate import run as run_migrations  # noqa: E402

SERVICE_TOKEN = "test-service-token-0123456789abcdef"


class StubVerifier:
    """Maps cookie -> Principal; anything else is an invalid session."""

    def __init__(self, sessions: dict[str, Principal | ProblemError]) -> None:
        self.sessions = sessions

    async def verify(self, cookie: str) -> Principal:
        found = self.sessions.get(cookie)
        if isinstance(found, ProblemError):
            raise found
        if found:
            return found
        raise ProblemError(401, "Missing or invalid session")

    async def aclose(self) -> None: ...


@pytest_asyncio.fixture(scope="session", autouse=True, loop_scope="session")
async def _migrated() -> None:
    await run_migrations()


@pytest.fixture
def tenants() -> tuple[str, str]:
    run = uuid.uuid4().hex[:8]
    return f"test-a-{run}", f"test-b-{run}"


@pytest_asyncio.fixture
async def owner() -> AsyncIterator[asyncpg.Connection]:
    conn = await asyncpg.connect(Settings().database_url)  # type: ignore[call-arg]
    await register_vector(conn)
    yield conn
    await conn.execute("delete from ai_document where tenant_id like 'test-%'")
    await conn.close()


@pytest_asyncio.fixture
async def app(tenants: tuple[str, str], owner: asyncpg.Connection):  # noqa: ARG001 - owner ensures cleanup
    a, b = tenants
    application = create_app(Settings(service_token=SERVICE_TOKEN))  # type: ignore[call-arg]
    async with application.router.lifespan_context(application):
        application.state.verifier = StubVerifier({
            "session=a": Principal(a, "user-a", "session"),
            "session=b": Principal(b, "user-b", "session"),
            "session=none": ProblemError(403, "No active organization"),
        })
        yield application


@pytest_asyncio.fixture
async def client(app) -> AsyncIterator[httpx.AsyncClient]:
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test", trust_env=False) as c:
        yield c


def as_a() -> dict[str, str]:
    return {"cookie": "session=a"}


def as_b() -> dict[str, str]:
    return {"cookie": "session=b"}
