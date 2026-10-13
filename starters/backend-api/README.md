# backend-api starter (NestJS 12 + Drizzle + PostgreSQL 18 + Valkey + Better Auth)

A runnable API that wires every kit backend module. `src/modules/*` are **symlinks** to `backend/*`, so
the kit's modules are exercised in place. A project copies this folder and runs
`scripts/vendor-kit.sh` to turn them into real files.

```bash
cd starters && cp .env.example .env && docker compose up -d   # Postgres 18+pgvector :5442, Valkey :6380, RustFS :9000, Mailpit :8025
cd backend-api && npm ci && npm approve-scripts esbuild @swc/core sharp
npm run db:migrate && npm run db:seed && npm run db:seed:demo  # demo: priya.shah@example.com / demo-password-123
npm run dev                                                    # http://localhost:3000, Swagger UI at /docs
```

| Module (`backend/…`) | In this app |
|---|---|
| `logging` | pino JSON logs, `x-request-id`, redaction, OTel ids |
| `http` | problem+json filter, Zod validation + OpenAPI 3.1 schemas, `Idempotency-Key` (POST /projects), Redis throttler (300/min/IP), webhook signing helpers |
| `database` | `DB` (app_user, RLS) / `DB_ADMIN` (owner), `withTenant`, outbox |
| `authentication` | Better Auth at `/api/auth`: email+password, magic link, passkeys, 2FA, organizations (= tenants), optional Google/GitHub |
| `permissions` + `authorization` | roles → `resource:action` permissions, `@RequirePermission`, `@Tenant()`, `/access/*` |
| `jobs` | BullMQ queues `notifications`, `files` (+ DLQs), outbox relay |
| `notifications` | `project.created` workflow → in-app inbox + React Email via Mailpit |
| `file-storage` | presigned upload → scan → WebP variants → presigned download (RustFS locally) |
| `audit-log` | per-tenant hash chain, `GET /audit/verify` |

- **`src/projects/` is the example resource.** It's tenant-scoped (RLS), permission-checked, idempotent
  on create, audited inside the same transaction, and notifies through the outbox.

## Contract

`npm run openapi` writes `openapi.json` (OpenAPI 3.1; every operation declares the `Problem` default
response). Clients are generated from it: web via Orval (`starters/web-saas`), Flutter via Dio
(`starters/flutter-app`). Regenerate after any controller or schema change. See `patterns/api/README.md`.

## Database

- **Migrations:** `npm run db:generate` (drizzle-kit, from every module schema re-exported in
  `src/db/schema.ts`) + hand-written SQL for roles/RLS (`drizzle/0001_security.sql`). Then
  `npm run db:migrate`, which also creates `app_user` from `DATABASE_APP_URL`.
- **Two roles:** the API runs as `app_user` (no ownership, no BYPASSRLS). Migrations, the outbox relay,
  workers and Better Auth use the owner. Conventions: `patterns/database/README.md`.

## Tests

`npm run check` runs the strict typecheck and the unit tests (all modules). `npm run test:e2e` runs the
real app against the compose services and covers:

- 401/422 problems
- owner permissions and viewer denial
- idempotent replay and payload mismatch
- tenant isolation through the API and directly against RLS (reads and cross-tenant writes)
- audit verify and tamper detection
- outbox → BullMQ → in-app and email delivery (checked in Mailpit), and opt-outs
- presigned upload → scan → WebP variants → download, plus rejection of bad uploads
- the shared rate limiter

## Production notes

- **Image:** `Dockerfile` builds a non-root runtime image; build it after `vendor-kit.sh`.
- **Process split:** run the API with `OUTBOX_RELAY=off` and a worker deployment from the same image.
- **TLS and cookies:** put TLS in front. `BETTER_AUTH_URL` must be the public `https://` URL, which turns
  on secure cookies.
- **Secrets** come from the environment only (`src/config/env.ts` validates them at boot).
