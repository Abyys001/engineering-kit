# permissions (role → permission model, tenant-aware)

- **Tables:** `role` (`tenant_id` null = system template, unique per tenant + key) and `role_permission`
  (`"resource:action"`, `*` wildcards).
- **Role source:** a member's role is the Better Auth organization member role (`owner`, `admin`,
  `member`, custom…). A tenant row with the same key overrides the system template. Comma-separated
  multi-roles are unioned.
- **Defaults:** `DEFAULT_ROLES` in `catalog.ts`. `PermissionsService.seedDefaults()` writes them
  idempotently.
- **Enforcement:** `backend/authorization` checks these permissions (guard, decorator, `can()`).

Model after BoxyHQ's SaaS starter roles (`sources/dashboards/boxyhq-saas-starter`, Apache-2.0),
re-implemented on Drizzle.
