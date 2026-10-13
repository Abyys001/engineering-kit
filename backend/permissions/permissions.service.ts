import { Inject, Injectable } from "@nestjs/common"
import { and, eq, isNull, or, sql } from "drizzle-orm"

import { member } from "../authentication/schema"
import { DB_ADMIN, type Database } from "../database/database.module"

import { DEFAULT_ROLES } from "./catalog"
import { role, rolePermission } from "./schema"

@Injectable()
export class PermissionsService {
  constructor(@Inject(DB_ADMIN) private readonly db: Database) {}

  /** The member's role in the tenant, or null when the user isn't a member (→ 403 upstream). */
  async roleOf(tenantId: string, userId: string): Promise<string | null> {
    const [row] = await this.db
      .select({ role: member.role })
      .from(member)
      .where(and(eq(member.organizationId, tenantId), eq(member.userId, userId)))
      .limit(1)
    return row?.role ?? null
  }

  /**
   * Permissions for the role key in this tenant: a tenant-specific role wins over the system template
   * with the same key. Better Auth may store several comma-separated roles; their grants are unioned.
   */
  async permissionsFor(tenantId: string, userId: string): Promise<string[]> {
    const roleKeys = (await this.roleOf(tenantId, userId))?.split(",").map((r) => r.trim()).filter(Boolean) ?? []
    if (!roleKeys.length) return []
    const rows = await this.db
      .select({ key: role.key, tenantId: role.tenantId, permission: rolePermission.permission })
      .from(role)
      .innerJoin(rolePermission, eq(rolePermission.roleId, role.id))
      .where(and(sql`${role.key} in ${roleKeys}`, or(eq(role.tenantId, tenantId), isNull(role.tenantId))))
    const tenantKeys = new Set(rows.filter((r) => r.tenantId === tenantId).map((r) => r.key))
    return [...new Set(rows.filter((r) => r.tenantId === tenantId || !tenantKeys.has(r.key)).map((r) => r.permission))].sort()
  }

  /** Idempotently writes DEFAULT_ROLES as system templates (used by the starter's seed). */
  async seedDefaults(): Promise<void> {
    for (const [key, def] of Object.entries(DEFAULT_ROLES)) {
      const existing = await this.db.select({ id: role.id }).from(role).where(and(eq(role.key, key), isNull(role.tenantId))).limit(1)
      const id = existing[0]?.id ?? (await this.db.insert(role).values({ key, name: def.name }).returning({ id: role.id }))[0]!.id
      await this.db.delete(rolePermission).where(eq(rolePermission.roleId, id))
      await this.db.insert(rolePermission).values(def.permissions.map((permission) => ({ roleId: id, permission })))
    }
  }
}
