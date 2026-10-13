# audit-log (append-only, per-tenant hash chain)

- **`AuditService.record(tx, scope, { action, targetType, targetId, data })`:** call it inside the
  business transaction (`withTenant`), so the audit event commits or rolls back with the change. A
  per-tenant advisory lock keeps `seq` gap-free; `hash = sha256(prev_hash ‖ canonical(event))`.
- **`verify(scope)`** recomputes the chain and returns `{ ok, events, brokenAtSeq? }`. Expose it to
  auditors (`GET /audit/verify`, `audit:read`).
- **Tamper resistance:** the starter's migration grants `app_user` INSERT/SELECT only (no UPDATE/DELETE)
  on `audit_event` and puts it under RLS. Owner-level tampering is still detectable via `verify`. For
  external anchoring, periodically publish the latest `hash` (e.g. to a ticket or WORM bucket).
- **Data:** keep personal data minimal. Store ids and changed field names, not full records.
