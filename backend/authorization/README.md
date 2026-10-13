# authorization (guard + decorator + `can()`)

| Export | Purpose |
|---|---|
| `@RequirePermission("project:create")` | The route needs an active organization and the permission (validated at decoration time) |
| `PermissionGuard` (global via `AuthorizationModule`) | Runs after Better Auth's `AuthGuard`. 403 with a reason when denied. Resolves the tenant scope |
| `@Tenant()` | `{ tenantId, userId }` for `withTenant(db, scope, fn)` (RLS) |
| `can(granted, { resource, action })` | Pure check with wildcards; the same contract as Refine's `accessControlProvider` |
| `GET /access/permissions`, `GET /access/can?resource=&action=` | For UIs to hide or disable actions; never a substitute for the server check |

- **Authorization runs on every mutation,** not just at the route: services also run inside `withTenant`,
  so a missing check still can't cross tenants (RLS).
- **Pattern sources:** Refine's `can()` contract (`sources/dashboards/refine`, MIT) and BoxyHQ's role model.
