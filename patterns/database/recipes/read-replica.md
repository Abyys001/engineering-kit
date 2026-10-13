# Read replicas

- **Route by intent, not by statement:** a second Drizzle instance on the replica pool
  (`DB_READ`). Use it only for read-mostly endpoints that tolerate lag: reports, search, exports.
  Never use it for read-your-own-writes flows (after a POST, the same user's GET hits the primary).
- **Drizzle's `withReplicas(primary, [replica])`** routes `select` to replicas automatically. Prefer
  explicit injection in services so the lag trade-off is visible in code review.
- **RLS works the same on replicas.** The tenant `set_config` must run in the same transaction on the
  replica connection, so `withTenant(dbRead, …)`.
- **Watch lag:** export `pg_last_xact_replay_timestamp()` lag as a metric, and fail back to the primary
  above a threshold.
