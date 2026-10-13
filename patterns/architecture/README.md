# Architecture: module boundaries for kit-based products

- **Modules are vertical.** Each module (`backend/<module>`, a product's `src/<feature>`) owns its tables
  (`schema.ts`), service, controller, jobs and tests. Other modules call its **service**, never its
  tables. Exception: read-only joins to identity (`user`, `member`) through the owner connection.
- **Request path vs system path.** Request handlers use `DB` (`app_user`, RLS) inside `withTenant`.
  Workers, the outbox relay and auth use `DB_ADMIN`, and must take ids from trusted sources (jobs
  created by the API), never from user input.
- **Side effects leave through the outbox.** Write the change + an outbox event in one transaction, and
  deliver via BullMQ jobs. Handlers are idempotent (job id = outbox id).
- **One contract.** OpenAPI 3.1 from the API. Web and mobile clients are generated (`patterns/api`).
- **Process topology:** start with one deployable (API + in-process workers). Split workers out
  (`OUTBOX_RELAY=off` on API pods) when queue latency or CPU-heavy jobs (sharp, AI) affect request
  latency. Add services (the AI service) only with their own data and auth checks.
- **Where new code goes:**
  - Shared across products → promote into `backend/` with tests + README (kit rules).
  - Product-specific → the product repo. Never edit the kit for one product.
