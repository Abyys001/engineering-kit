# ai-service

Tenant-scoped RAG service: **FastAPI + PydanticAI + pgvector**. Ingest text/Markdown, hybrid-search it (vector cosine + full-text, reciprocal-rank fusion) and chat over it with a PydanticAI agent that cites chunk ids.

Patterns promoted (not copied) from `sources/ai/full-stack-ai-agent-template` (MIT: PydanticAI agent + tool, RAG ingest/retrieve split, pgvector store) and the two FastAPI sources (settings, problem handlers, request-id logging). No third-party source code is included, so no extra notices are needed.

## Architecture

```
browser / web-saas ──cookie──┐
backend-api / workers ─X-Service-Token + X-Tenant-Id─┤
                             ▼
  FastAPI (app/) ── auth ──► Better Auth  GET /api/auth/get-session   (cookie forwarded, 45 s cache)
     │  rate limit (Valkey, fixed window / tenant / minute)
     ├─ asyncpg pool as role ai_user (non-owner, RLS enforced)
     │     every request: BEGIN; select set_config('app.tenant_id', $1, true); …
     └─ PydanticAI Agent ─ tool search_knowledge ─► hybrid_search (same tenant tx)
Postgres: ai_document, ai_chunk(embedding vector(D) HNSW cosine, tsv GIN), both with FORCE RLS
```

| Area | Choice and why |
|---|---|
| DB layer | **asyncpg directly** (+ `pgvector.asyncpg`). The service is ~3 tables and raw SQL (`<=>`, `websearch_to_tsquery`); an ORM adds nothing. |
| Migrations | Plain `migrations/*.sql` applied by `python -m app.migrate` (tracked in `ai_schema_migration`, advisory-locked). Creates `ai_user` from `AI_DATABASE_APP_URL`, substitutes `{{EMBEDDING_DIM}}`. Same flow as backend-api's `migrate.ts`. |
| Tenancy | `tenant_id text` + policy `tenant_id = current_setting('app.tenant_id', true)` with `FORCE RLS`, plus `owner_all` for the migration owner. Chunks use a composite FK `(document_id, tenant_id)`, so a chunk can't reference another tenant's document. |
| Chunking | Character windows (`CHUNK_SIZE`/`CHUNK_OVERLAP`) that cut at paragraph > line > sentence > word boundaries. |
| Hybrid search | Top `4*k` by cosine and top `4*k` by `ts_rank_cd`, fused with RRF (k=60) in Python. `hnsw.iterative_scan=relaxed_order` so RLS post-filtering can't starve small tenants. FTS uses the `simple` config (language-neutral; Persian/RTL safe, no stemming). |
| Errors | RFC 9457 `application/problem+json` with the backend's shape: `type,title,status,detail,instance,requestId,errors[{path,message,code}]`. 401/403/404/413/422/429/500, 502 for upstream (auth/model) failures. |
| Logging | JSON lines with `requestId` (inbound `x-request-id` honoured if `[A-Za-z0-9._-]{1,128}`, always echoed). Only method/path/status/ms are logged: never document text or prompts. |

## Run

Python >=3.13; all pinned deps install and the suite passes on 3.14.7 (the Docker image uses 3.13, not build-verified offline). No `uv` required.

```bash
cd starters && cp .env.example .env && docker compose up -d     # shared Postgres(pgvector)/Valkey
cd ai-service
python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.lock
cp .env.example .env                                            # AI_MOCK_MODE=true by default
.venv/bin/python -m app.migrate                                 # role + schema (owner DATABASE_URL)
.venv/bin/uvicorn app.asgi:app --reload --port 8000
.venv/bin/python -m pytest -q                                   # offline, needs Postgres + Valkey up
```

If the shell exports a proxy, keep `NO_PROXY=localhost,127.0.0.1,::1`. Dependencies are pinned in `pyproject.toml`; `requirements.lock` is the full resolved set (`pip freeze`), `requirements-dev.lock` adds pytest.

Docker: `docker build -t ai-service .` (python:3.13-slim, non-root uid 10001, healthcheck). Run `python -m app.migrate` as a one-off job with the owner `DATABASE_URL`; the running container only needs `AI_DATABASE_APP_URL`.

Compose block for the coordinator (`starters/docker-compose.yml`):

```yaml
  ai-service:
    build: ./ai-service
    env_file: .env
    environment:
      DATABASE_URL: postgres://${POSTGRES_USER:-app}:${POSTGRES_PASSWORD:-app}@postgres:5432/${POSTGRES_DB:-app}
      AI_DATABASE_APP_URL: postgres://ai_user:ai_user@postgres:5432/${POSTGRES_DB:-app}
      REDIS_URL: redis://valkey:6379
      AUTH_BASE_URL: http://backend-api:3000/api/auth
      AI_MOCK_MODE: ${AI_MOCK_MODE:-true}
    ports: ["8000:8000"]
    depends_on: { postgres: { condition: service_healthy }, valkey: { condition: service_healthy } }
```

## Env vars (see `.env.example`)

Settings are validated at startup (`app/config.py`); bad values stop the process.

`DATABASE_URL` (owner, migrations only) · `AI_DATABASE_APP_URL` (runtime role) · `REDIS_URL` · `AUTH_BASE_URL` · `SESSION_CACHE_TTL_SECONDS` · `SERVICE_TOKEN` (>=24 chars, empty = disabled) · `WEB_ORIGIN` (CORS with credentials) · `AI_MOCK_MODE` · `AI_MODEL` (default `anthropic:claude-sonnet-5-5`, any PydanticAI model string) · `EMBEDDING_MODEL` (PydanticAI embedding string, required unless mock) · `EMBEDDING_DIM` (default 1536, <=2000; **fixed into `vector(D)` at first migration**, changing it needs a new migration + re-embed) · `CHUNK_SIZE` · `CHUNK_OVERLAP` · `MAX_DOCUMENT_CHARS` · `RATE_LIMIT_PER_MINUTE` · provider keys (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `OPENAI_BASE_URL` for local OpenAI-compatible embedders) are read by PydanticAI.

## AI_MOCK_MODE

`true` = zero network calls to providers. The agent uses PydanticAI `TestModel` (calls `search_knowledge`, answers with the tool output, so citations are real) and embeddings are a deterministic feature-hashing bag-of-words vector of dimension `EMBEDDING_DIM` (shared words => high cosine, so ranking tests are meaningful). Never use it outside dev/test.

## Auth

1. **Browser session (default).** The request's `Cookie` header is forwarded to `AUTH_BASE_URL/get-session`; `session.activeOrganizationId` becomes the tenant. No session -> 401, no active organization -> 403. Results are cached per `sha256(cookie)` for `SESSION_CACHE_TTL_SECONDS` (in-process; negatives too). The browser must reach this service with the same cookie (same registrable domain behind the reverse proxy, or via the web app's proxy route).
2. **Service-to-service.** `X-Service-Token: <SERVICE_TOKEN>` (static secret, constant-time compare) + `X-Tenant-Id: <tenant>`. A token wins over cookies; wrong token -> 401; missing tenant -> 403. Keep it on the internal network and rotate by redeploying; the tenant is trusted from the caller, so only backend code should hold the token.

## API

| Method | Path | Notes |
|---|---|---|
| POST | `/documents` | `{title<=200, text, source?}`, text <= `MAX_DOCUMENT_CHARS` (413 otherwise) -> 201 `{id,title,source,created_at,chunks}` |
| GET | `/documents?limit&offset` | tenant's documents with chunk counts |
| DELETE | `/documents/{id}` | 204, 404 if absent/other tenant (cascades chunks) |
| POST | `/search` | `{query<=1000, top_k 1..50}` -> `{results:[{chunk_id,document_id,ord,content,score,vector_score,text_score}]}` |
| POST | `/chat` | `{message<=4000}` -> `{answer, citations:[{chunk_id,document_id,ord,score}]}` |
| POST | `/chat/stream` | SSE: `event: delta {text}` ..., then `event: done {citations}` or `event: error {detail}` |
| GET | `/health` | `{status,db,valkey}`, 503 when degraded |

All but `/health` are authenticated and rate-limited per tenant (429 + `Retry-After`; fails open with a warning if Valkey is down).

## How callers use it

- **web-saas:** `fetch("/ai/chat/stream", {method:"POST", credentials:"include", ...})` through the reverse proxy / Next rewrite so the Better Auth cookie reaches the service; read the SSE with `fetch` + `ReadableStream`.
- **backend-api / jobs:** call with `X-Service-Token` + `X-Tenant-Id` (e.g. ingest a file after upload, `POST /documents`).

## Licences (pinned in `pyproject.toml`, resolved in `requirements.lock`)

| Package | Version | Licence |
|---|---|---|
| fastapi | 0.143.0 | MIT |
| starlette | 1.8.0 | BSD-3-Clause |
| uvicorn | 0.54.0 | BSD-3-Clause |
| pydantic / pydantic-core | 2.14.1 / 2.50.1 | MIT |
| pydantic-settings | 2.15.0 | MIT |
| pydantic-ai-slim (+ pydantic-graph) | 2.55.0 | MIT |
| anthropic / openai SDKs | 1.13.0 / 3.29.0 | MIT / Apache-2.0 |
| asyncpg | 0.32.0 | Apache-2.0 |
| pgvector (python) | 0.5.1 | MIT |
| numpy (pgvector dep) | 2.5.4 | BSD-3-Clause (+ bundled permissive) |
| redis | 8.1.0 | MIT |
| httpx | 0.28.1 | BSD-3-Clause |
| pytest / pytest-asyncio (dev) | 9.1.1 / 1.4.0 | MIT / Apache-2.0 |
| certifi (transitive) | 2026.7.22 | MPL-2.0 (file-level copyleft, unmodified use is fine) |

Infra: Postgres 18 + pgvector 0.8.1 (PostgreSQL licence / MIT-style), Valkey (BSD-3).
