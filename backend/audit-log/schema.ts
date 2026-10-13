import { bigint, char, index, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core"

import { id, tenantId } from "../database/columns"

/**
 * Append-only, per-tenant hash chain: hash = sha256(prev_hash ‖ canonical(event)). Editing or deleting
 * any row breaks every later hash, which `verify` detects. The API role gets INSERT/SELECT only.
 */
export const auditEvent = pgTable(
  "audit_event",
  {
    id: id(),
    tenantId: tenantId(),
    seq: bigint("seq", { mode: "number" }).notNull(),
    actorId: text("actor_id"),
    action: text("action").notNull(),
    targetType: text("target_type").notNull(),
    targetId: text("target_id"),
    data: jsonb("data").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull(),
    prevHash: char("prev_hash", { length: 64 }).notNull(),
    hash: char("hash", { length: 64 }).notNull(),
  },
  (t) => [uniqueIndex("audit_event_tenant_seq").on(t.tenantId, t.seq), index("audit_event_target").on(t.tenantId, t.targetType, t.targetId)],
)
