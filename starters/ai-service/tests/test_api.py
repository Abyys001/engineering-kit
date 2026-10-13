import asyncpg
import httpx
import pytest
from pgvector.asyncpg import register_vector

from app.config import Settings
from app.embeddings import hash_embedding
from tests.conftest import SERVICE_TOKEN, as_a, as_b

DOC = "Pgvector adds vector similarity search to Postgres.\n\nHNSW indexes speed up cosine distance queries."


async def add_doc(client: httpx.AsyncClient, headers: dict[str, str], title: str = "Notes", text: str = DOC):
    res = await client.post("/documents", json={"title": title, "text": text}, headers=headers)
    assert res.status_code == 201, res.text
    return res.json()


async def test_health_and_request_id(client: httpx.AsyncClient):
    res = await client.get("/health", headers={"x-request-id": "abc-123"})
    assert res.status_code == 200
    assert res.json() == {"status": "ok", "db": "ok", "valkey": "ok"}
    assert res.headers["x-request-id"] == "abc-123"
    assert client.headers.get("x-request-id") is None
    res = await client.get("/health", headers={"x-request-id": "bad id with spaces!"})
    assert res.headers["x-request-id"] != "bad id with spaces!"


async def test_document_lifecycle(client: httpx.AsyncClient):
    doc = await add_doc(client, as_a())
    assert doc["chunks"] >= 1
    listing = (await client.get("/documents", headers=as_a())).json()
    assert [d["id"] for d in listing] == [doc["id"]]
    assert (await client.delete(f"/documents/{doc['id']}", headers=as_a())).status_code == 204
    res = await client.delete(f"/documents/{doc['id']}", headers=as_a())
    assert res.status_code == 404 and res.headers["content-type"].startswith("application/problem+json")
    assert (await client.get("/documents", headers=as_a())).json() == []


async def test_hybrid_search_ranks_relevant_chunk_first(client: httpx.AsyncClient):
    await add_doc(client, as_a(), "db", DOC)
    await add_doc(client, as_a(), "cooking", "Simmer the tomato sauce slowly with basil and garlic.")
    res = await client.post("/search", json={"query": "cosine HNSW indexes", "top_k": 3}, headers=as_a())
    assert res.status_code == 200
    hits = res.json()["results"]
    assert "HNSW" in hits[0]["content"]
    assert hits[0]["score"] >= hits[-1]["score"]
    assert hits[0]["vector_score"] is not None and hits[0]["text_score"] is not None


async def test_tenant_isolation_through_api(client: httpx.AsyncClient):
    doc = await add_doc(client, as_a(), "secret", "The launch codename is Bluebird.")
    res = await client.post("/search", json={"query": "Bluebird codename"}, headers=as_b())
    assert res.status_code == 200 and res.json()["results"] == []
    assert (await client.get("/documents", headers=as_b())).json() == []
    assert (await client.delete(f"/documents/{doc['id']}", headers=as_b())).status_code == 404
    assert len((await client.get("/documents", headers=as_a())).json()) == 1


async def test_tenant_isolation_as_api_role(client: httpx.AsyncClient, tenants: tuple[str, str]):
    """Direct SQL as ai_user: RLS alone must hide other tenants, and block cross-tenant writes."""
    a, b = tenants
    await add_doc(client, as_a(), "secret", "The launch codename is Bluebird.")
    conn = await asyncpg.connect(Settings().ai_database_app_url)  # type: ignore[call-arg]
    await register_vector(conn)
    try:
        assert await conn.fetchval("select count(*) from ai_chunk") == 0  # no tenant set -> nothing visible
        async with conn.transaction():
            await conn.execute("select set_config('app.tenant_id', $1, true)", b)
            assert await conn.fetchval("select count(*) from ai_chunk") == 0
            assert await conn.fetchval("select count(*) from ai_document") == 0
            with pytest.raises(asyncpg.PostgresError):  # WITH CHECK rejects writing as another tenant
                await conn.execute("insert into ai_document (tenant_id, title) values ($1, 'x')", a)
        async with conn.transaction():
            await conn.execute("select set_config('app.tenant_id', $1, true)", a)
            assert await conn.fetchval("select count(*) from ai_chunk") == 1
            rows = await conn.fetch("select 1 from ai_chunk order by embedding <=> $1 limit 5", hash_embedding("Bluebird", 1536))
            assert len(rows) == 1
    finally:
        await conn.close()


async def test_auth_failures_are_problem_json(client: httpx.AsyncClient):
    res = await client.get("/documents")
    assert res.status_code == 401
    assert res.headers["content-type"].startswith("application/problem+json")
    body = res.json()
    assert {"type", "title", "status", "detail", "instance", "requestId"} <= body.keys()
    assert body["instance"] == "/documents" and body["requestId"] == res.headers["x-request-id"]
    assert (await client.get("/documents", headers={"cookie": "session=forged"})).status_code == 401
    assert (await client.get("/documents", headers={"cookie": "session=none"})).status_code == 403


async def test_service_token_mode(client: httpx.AsyncClient, tenants: tuple[str, str]):
    a, _ = tenants
    ok = {"x-service-token": SERVICE_TOKEN, "x-tenant-id": a}
    assert (await client.post("/documents", json={"title": "t", "text": "svc doc"}, headers=ok)).status_code == 201
    assert len((await client.get("/documents", headers=as_a())).json()) == 1  # same tenant as the session
    assert (await client.get("/documents", headers={"x-service-token": "wrong-token", "x-tenant-id": a})).status_code == 401
    assert (await client.get("/documents", headers={"x-service-token": SERVICE_TOKEN})).status_code == 403


async def test_validation_errors_are_problem_json_422(client: httpx.AsyncClient):
    res = await client.post("/documents", json={"title": "", "text": "x", "bogus": 1}, headers=as_a())
    assert res.status_code == 422
    assert res.headers["content-type"].startswith("application/problem+json")
    body = res.json()
    assert body["title"] == "Validation failed" and body["status"] == 422
    assert {e["path"] for e in body["errors"]} == {"title", "bogus"}
    assert all({"path", "message"} <= e.keys() for e in body["errors"])
    assert (await client.post("/search", json={"query": "x", "top_k": 500}, headers=as_a())).status_code == 422
    assert (await client.delete("/documents/not-a-uuid", headers=as_a())).status_code == 422


async def test_oversized_document_rejected(client: httpx.AsyncClient, app):
    app.state.settings.max_document_chars = 100
    res = await client.post("/documents", json={"title": "big", "text": "x" * 101}, headers=as_a())
    assert res.status_code == 413 and res.json()["status"] == 413


async def test_rate_limit_per_tenant(client: httpx.AsyncClient, app):
    app.state.settings.rate_limit_per_minute = 2
    codes = [(await client.get("/documents", headers=as_a())).status_code for _ in range(3)]
    assert codes == [200, 200, 429]
    assert (await client.get("/documents", headers=as_b())).status_code == 200  # other tenant unaffected


async def test_chat_returns_citations_with_test_model(client: httpx.AsyncClient):
    doc = await add_doc(client, as_a(), "db", DOC)
    res = await client.post("/chat", json={"message": "How do HNSW indexes help?"}, headers=as_a())
    assert res.status_code == 200, res.text
    body = res.json()
    assert body["answer"]
    assert body["citations"] and body["citations"][0]["document_id"] == doc["id"]
    other = await client.post("/chat", json={"message": "How do HNSW indexes help?"}, headers=as_b())
    assert other.json()["citations"] == []


async def test_chat_stream_sse(client: httpx.AsyncClient):
    await add_doc(client, as_a(), "db", DOC)
    res = await client.post("/chat/stream", json={"message": "cosine HNSW"}, headers=as_a())
    assert res.status_code == 200 and res.headers["content-type"].startswith("text/event-stream")
    assert "event: delta" in res.text
    assert res.text.rstrip().split("\n\n")[-1].startswith("event: done")
    assert '"chunk_id"' in res.text
