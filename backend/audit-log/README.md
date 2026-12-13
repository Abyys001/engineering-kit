# audit-log

Two independent implementations live here and both are kept.

## NestJS starter — append-only, per-tenant hash chain

- **`AuditService.record(tx, scope, { action, targetType, targetId, data })`:** call it inside the
  business transaction (`withTenant`), so the audit event commits or rolls back with the change. A
  per-tenant advisory lock keeps `seq` gap-free; `hash = sha256(prev_hash ‖ canonical(event))`.
- **`verify(scope)`** recomputes the chain and returns `{ ok, events, brokenAtSeq? }`. Expose it to
  auditors (`GET /audit/verify`, `audit:read`).
- **Tamper resistance:** the starter's migration grants `app_user` INSERT/SELECT only (no UPDATE/DELETE)
  on `audit_event` and puts it under RLS. Owner-level tampering is still detectable via `verify`. For
  external anchoring, periodically publish the latest `hash` (e.g. to a ticket or WORM bucket).
- **Data:** keep personal data minimal. Store ids and changed field names, not full records.

## Contract-scoped hash chain (`src/`)

Per-contract, hash-chained, append-only event log. **Origin:** original. Complements the kit's Refine audit-log provider contract (`sources/dashboards/refine`), which is UI-side.

### Tradeoff
Hash chaining is tamper *evidence*. It does not stop a DB admin rewriting the whole chain, and truncation of the tail is invisible unless the head hash is anchored elsewhere (put it in the completion certificate, or a third-party timestamp). Prevention is the database's job. Chain **per contract**, never globally: a global chain serializes every write.

### Postgres hardening (apply in your migration)
```sql
REVOKE UPDATE, DELETE, TRUNCATE ON audit_events FROM app_role;
CREATE FUNCTION audit_events_immutable() RETURNS trigger LANGUAGE plpgsql AS
$$ BEGIN RAISE EXCEPTION 'audit_events is append-only'; END $$;
CREATE TRIGGER audit_events_no_mutation BEFORE UPDATE OR DELETE ON audit_events
  FOR EACH ROW EXECUTE FUNCTION audit_events_immutable();
CREATE UNIQUE INDEX audit_events_chain ON audit_events (contract_id, seq);
```
Append inside the transaction holding `SELECT … FROM contracts WHERE id = $1 FOR UPDATE`; `unique (contract_id, seq)` is the backstop.
