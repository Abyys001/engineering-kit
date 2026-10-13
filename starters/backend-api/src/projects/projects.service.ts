import { Inject, Injectable, NotFoundException } from "@nestjs/common"
import { and, desc, eq, isNull, lt } from "drizzle-orm"

import { AuditService } from "../modules/audit-log/audit.service"
import { DB, type Database } from "../modules/database/database.module"
import { type TenantScope, withTenant } from "../modules/database/tenant"
import { NotificationsService } from "../modules/notifications/notifications.service"

import { project } from "./schema"

export interface ProjectInput {
  name: string
  description?: string
  budget: { minor: string; currency: string }
}

const toDto = (p: typeof project.$inferSelect) => ({
  id: p.id,
  name: p.name,
  description: p.description,
  budget: { minor: String(p.budgetMinor), currency: p.budgetCurrency },
  createdAt: p.createdAt.toISOString(),
  updatedAt: p.updatedAt.toISOString(),
})

@Injectable()
export class ProjectsService {
  constructor(
    @Inject(DB) private readonly db: Database,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
  ) {}

  list(scope: TenantScope, opts: { before?: string; limit: number }) {
    return withTenant(this.db, scope, async (tx) => {
      const rows = await tx
        .select()
        .from(project)
        .where(and(isNull(project.deletedAt), opts.before ? lt(project.id, opts.before) : undefined))
        .orderBy(desc(project.id))
        .limit(opts.limit)
      return { items: rows.map(toDto), nextCursor: rows.length === opts.limit ? rows.at(-1)!.id : null }
    })
  }

  async get(scope: TenantScope, id: string) {
    const [row] = await withTenant(this.db, scope, (tx) => tx.select().from(project).where(and(eq(project.id, id), isNull(project.deletedAt))).limit(1))
    if (!row) throw new NotFoundException("Project not found")
    return toDto(row)
  }

  async create(scope: TenantScope, input: ProjectInput) {
    const created = await withTenant(this.db, scope, async (tx) => {
      const [row] = await tx
        .insert(project)
        .values({ tenantId: scope.tenantId, name: input.name, description: input.description, budgetMinor: BigInt(input.budget.minor), budgetCurrency: input.budget.currency })
        .returning()
      await this.audit.record(tx, scope, { action: "project.create", targetType: "project", targetId: row!.id, data: { name: input.name } })
      return row!
    })
    if (scope.userId) {
      await this.notifications.trigger(scope, { workflow: "project.created", userId: scope.userId, payload: { projectId: created.id, name: created.name } })
    }
    return toDto(created)
  }

  async update(scope: TenantScope, id: string, input: Partial<ProjectInput>) {
    return withTenant(this.db, scope, async (tx) => {
      const [row] = await tx
        .update(project)
        .set({
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.description !== undefined ? { description: input.description } : {}),
          ...(input.budget ? { budgetMinor: BigInt(input.budget.minor), budgetCurrency: input.budget.currency } : {}),
        })
        .where(and(eq(project.id, id), isNull(project.deletedAt)))
        .returning()
      if (!row) throw new NotFoundException("Project not found")
      await this.audit.record(tx, scope, { action: "project.update", targetType: "project", targetId: id, data: { fields: Object.keys(input) } })
      return toDto(row)
    })
  }

  async remove(scope: TenantScope, id: string) {
    await withTenant(this.db, scope, async (tx) => {
      const [row] = await tx.update(project).set({ deletedAt: new Date() }).where(and(eq(project.id, id), isNull(project.deletedAt))).returning({ id: project.id })
      if (!row) throw new NotFoundException("Project not found")
      await this.audit.record(tx, scope, { action: "project.delete", targetType: "project", targetId: id })
    })
  }
}
