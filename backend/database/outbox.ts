import { sql } from "drizzle-orm"
import { integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"

/**
 * Transactional outbox: write the event in the same transaction as the business change, and a
 * relay (backend/jobs OutboxRelay) publishes it to BullMQ afterwards. No lost or phantom events
 * when the app crashes between "commit" and "enqueue".
 */
export const outbox = pgTable("outbox", {
  id: uuid("id").primaryKey().default(sql`uuidv7()`),
  tenantId: text("tenant_id"),
  /** Job name in the jobs registry, e.g. "notifications.deliver". */
  topic: text("topic").notNull(),
  payload: jsonb("payload").notNull(),
  attempts: integer("attempts").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  lastError: text("last_error"),
})

export type OutboxInsert = typeof outbox.$inferInsert

type Executor = { insert: (table: typeof outbox) => { values: (v: OutboxInsert) => PromiseLike<unknown> } }

/** Enqueue inside the caller's transaction (`tx`), never on a separate connection. */
export async function enqueueOutbox(tx: Executor, event: { topic: string; payload: unknown; tenantId?: string | null }) {
  await tx.insert(outbox).values({ topic: event.topic, payload: event.payload, tenantId: event.tenantId ?? null })
}
