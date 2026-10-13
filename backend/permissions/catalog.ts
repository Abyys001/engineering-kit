/**
 * Default system roles, seeded with `tenant_id = null`. Products extend the resource list; tenants may
 * add custom roles. Keep `owner` total and `viewer` read-only.
 */
export const DEFAULT_ROLES: Record<string, { name: string; permissions: string[] }> = {
  owner: { name: "Owner", permissions: ["*:*"] },
  admin: {
    name: "Admin",
    permissions: ["project:*", "file:*", "member:*", "notification:*", "audit:read", "settings:*"],
  },
  member: {
    name: "Member",
    permissions: ["project:read", "project:create", "project:update", "file:*", "notification:read", "notification:update"],
  },
  viewer: { name: "Viewer", permissions: ["project:read", "file:read", "notification:read"] },
}
