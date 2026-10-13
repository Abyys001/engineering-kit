import { Inject, Injectable } from "@nestjs/common"
import { and, asc, desc, eq, lt, sql } from "drizzle-orm"
import type { NodePgDatabase } from "drizzle-orm/node-postgres"

import { DB, type Database } from "../database/database.module"
import { type TenantScope, withTenant } from "../database/tenant"

import { chainHash, type ChainEvent, firstBrokenLink, GENESIS } from "./chain"
import { auditEvent } from "./schema"

type Tx = Parameters<Parameters<NodePgDatabase["transaction"]>[0]>[0]

export interface AuditInput {
  action: string
  targetType: string
  targetId?: string
  data?: Record<string, unknown>
}

@Injectable()
export class AuditService {
  constructor(@Inject(DB) private readonly db: Database) {}

  /**
   * Append inside the caller's tenant transaction (`tx` from withTenant), so the audit event commits
   * or rolls back with the change it describes. A per-tenant advisory lock serialises the chain.
   */
  async record(tx: Tx, scope: TenantScope, input: AuditInput) {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${`audit:${scope.tenantId}`}, 0))`)
    const [last] = await tx.select({ seq: auditEvent.seq, hash: auditEvent.hash }).from(auditEvent).where(eq(auditEvent.tenantId, scope.tenantId)).orderBy(desc(auditEvent.seq)).limit(1)
    const event: ChainEvent = {
      tenantId: scope.tenantId,
      seq: (last?.seq ?? 0) + 1,
      actorId: scope.userId ?? null,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId ?? null,
      data: input.data ?? {},
      createdAt: new Date().toISOString(),
    }
    const prevHash = last?.hash ?? GENESIS
    const hash = chainHash(prevHash, event)
    await tx.insert(auditEvent).values({ ...event, prevHash, hash })
    return { seq: event.seq, hash }
  }

  async list(scope: TenantScope, opts: { beforeSeq?: number; limit: number; targetType?: string; targetId?: string }) {
    return withTenant(this.db, scope, (tx) =>
      tx
        .select()
        .from(auditEvent)
        .where(and(opts.beforeSeq ? lt(auditEvent.seq, opts.beforeSeq) : undefined, opts.targetType ? eq(auditEvent.targetType, opts.targetType) : undefined, opts.targetId ? eq(auditEvent.targetId, opts.targetId) : undefined))
        .orderBy(desc(auditEvent.seq))
        .limit(opts.limit),
    )
  }

  /** Recomputes the tenant's whole chain. */
  async verify(scope: TenantScope) {
    // createdAt is hashed as the ISO string written by record(); Postgres returns its own text format.
    const rows = await withTenant(this.db, scope, (tx) => tx.select().from(auditEvent).orderBy(asc(auditEvent.seq)))
    const broken = firstBrokenLink(
      rows.map((r) => ({ tenantId: r.tenantId, seq: r.seq, actorId: r.actorId, action: r.action, targetType: r.targetType, targetId: r.targetId, data: r.data, createdAt: new Date(r.createdAt).toISOString(), prevHash: r.prevHash, hash: r.hash })),
    )
    return broken === -1 ? { ok: true as const, events: rows.length } : { ok: false as const, events: rows.length, brokenAtSeq: rows[broken]!.seq }
  }
}
