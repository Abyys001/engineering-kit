# Database conventions (PostgreSQL 18 + Drizzle)

Implementation: `backend/database`. Reference app: `starters/backend-api` (with RLS and e2e isolation
tests).

## Columns

| Column | Rule |
|---|---|
| `id` | `uuid primary key default uuidv7()` (Postgres 18). Time-ordered (good B-tree locality, keyset pagination) and safe to expose |
| `tenant_id` | `text not null` = Better Auth organization id. Index it (usually first in composite indexes) |
| timestamps | `created_at` / `updated_at timestamptz not null default now()`. `updated_at` is set by the app (`$onUpdate`) |
| soft delete | `deleted_at timestamptz`. Queries filter `deleted_at is null`; purge with a job when retention requires it |
| money | `<name>_minor bigint` + `<name>_currency char(3)` (ISO 4217). Format at the edge with the currency's minor units |
| enums | `text` + a check/Drizzle enum. Avoid Postgres enum types, which are painful to migrate |
| JSON | `jsonb` only for genuinely schemaless data (payloads, settings). Never for data you filter on |

Naming: `snake_case` tables (singular) and columns; Drizzle `casing: "snake_case"` maps camelCase fields.

## Tenant isolation (RLS)

- **Two roles.** Migrations, workers and auth run as the **owner**. The API runs as **`app_user`**: no
  table ownership, `NOBYPASSRLS`, created by `migrate.ts` from `DATABASE_APP_URL`.
- **Tenant tables:** `ENABLE` + `FORCE ROW LEVEL SECURITY`, with policy
  `tenant_id = current_setting('app.tenant_id', true)` for `USING` and `WITH CHECK`
  (`tenantRlsPolicySql()` or `recipes/rls.sql`).
- **Per request:** `withTenant(db, scope, fn)` opens a transaction and runs
  `set_config('app.tenant_id', $1, true)`. The setting is transaction-local, so pooled connections never
  leak a tenant.
- **Least privilege:** `app_user` gets DML on tenant tables only, INSERT/SELECT on `audit_event`,
  INSERT on `outbox`, and nothing on identity tables.
- **Tests must prove isolation through the API and directly as `app_user`**, for reads and cross-tenant
  writes (see `starters/backend-api/test/api.e2e.ts`).

## Migrations

`drizzle-kit generate` (schema → SQL) + hand-written SQL migrations (`drizzle-kit generate --custom`) for
roles, RLS, triggers and extensions. Apply them with the migrator in CI/CD **before** rolling out code.
Rules:

- **Expand → migrate → contract:** add nullable / backfill / switch / drop in separate releases.
- **Indexes:** create them `CONCURRENTLY` in a custom migration on large tables.
- **Never edit an applied migration.** Write a new one.

## Seeds

- **System data** (role templates): `npm run db:seed`. It's idempotent.
- **Demo data** comes from `knowledge/synthetic-examples/<domain>/` (fabricated, example.com).
  `npm run db:seed:demo` loads the general-SaaS workspace (org, members with mapped roles, projects) through
  Better Auth's API. Follow the same shape for other domains: map the example's entities to your tables
  and stay idempotent by natural key.

## Recipes (`recipes/`)

| File | What |
|---|---|
| `rls.sql` | Enable/force RLS + tenant policy + owner policy for one table |
| `outbox.sql` | Outbox table + index (the relay lives in `backend/jobs`) |
| `audit-trigger.sql` | Row-change audit trigger (old/new diff into `audit_row_change`), for tables that need DB-level history beyond `backend/audit-log` |
| `pgvector.sql` | `vector` extension, embedding column, HNSW cosine index, top-k query with a tenant filter |
| `full-text.sql` | Generated `tsvector` column, GIN index, ranked search, and a `simple` config for non-English text |
| `read-replica.md` | Routing reads to replicas with Drizzle and the consistency caveats |
