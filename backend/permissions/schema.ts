import { sql } from "drizzle-orm"
import { pgTable, primaryKey, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core"

/**
 * Roles are keyed by the Better Auth member role ("owner", "admin", "member", or custom). A row with
 * `tenant_id = null` is a system template; a tenant may override or add roles with its own rows.
 */
export const role = pgTable(
  "role",
  {
    id: uuid("id").primaryKey().default(sql`uuidv7()`),
    tenantId: text("tenant_id"),
    key: text("key").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("role_tenant_key").on(sql`coalesce(${t.tenantId}, '')`, t.key)],
)

/** `permission` is "resource:action"; either part may be "*". */
export const rolePermission = pgTable(
  "role_permission",
  {
    roleId: uuid("role_id").notNull().references(() => role.id, { onDelete: "cascade" }),
    permission: text("permission").notNull(),
  },
  (t) => [primaryKey({ columns: [t.roleId, t.permission] })],
)
