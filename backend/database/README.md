# database (NestJS + Drizzle + PostgreSQL 18)

Drizzle module with two connections, column conventions, tenant context with row-level security, and a
transactional outbox. Conventions and recipes: `patterns/database/README.md`.

| Export | Purpose |
|---|---|
| `DatabaseModule.forRoot({ url, adminUrl })` | `DB` (API role, RLS applies) and `DB_ADMIN` (owner, for relay/migrations/seeds) |
| `id()`, `tenantId()`, `timestamps`, `softDelete`, `money(name)` | Column helpers: UUID v7 (`uuidv7()`), text tenant id, timestamptz, `*_minor bigint` + `*_currency char(3)` |
| `withTenant(db, { tenantId, userId }, fn)` | Transaction with `app.tenant_id`/`app.user_id` set (transaction-local) + AsyncLocalStorage scope |
| `tenantRlsPolicySql(table)` | `ENABLE` + `FORCE` RLS and a `tenant_isolation` policy for `app_user` |
| `outbox`, `enqueueOutbox(tx, event)` | Outbox table; the relay lives in `backend/jobs` |

- **Requires** Postgres 18 (`uuidv7()`); the starter uses `pgvector/pgvector:0.8.1-pg18`.
- **Roles.** The API must connect as a role that does **not** own the tables and lacks `BYPASSRLS`. The
  starter's first migration creates `app_user` for that.
