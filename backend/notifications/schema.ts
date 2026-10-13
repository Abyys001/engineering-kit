import { boolean, index, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core"

import { id, tenantId, timestamps } from "../database/columns"

export const CHANNELS = ["in_app", "email", "push"] as const
export type Channel = (typeof CHANNELS)[number]
export const MESSAGE_STATUSES = ["queued", "sent", "failed", "skipped"] as const

/**
 * Novu-style model on Postgres: the subscriber is the user, workflows live in code (workflows.ts),
 * each step that passes preferences becomes a `notification_message` row delivered by a job.
 */
export const notificationMessage = pgTable(
  "notification_message",
  {
    id: id(),
    tenantId: tenantId(),
    userId: text("user_id").notNull(),
    workflow: text("workflow").notNull(),
    channel: text("channel", { enum: CHANNELS }).notNull(),
    status: text("status", { enum: MESSAGE_STATUSES }).notNull().default("queued"),
    title: text("title").notNull(),
    body: text("body").notNull(),
    actionUrl: text("action_url"),
    data: jsonb("data").$type<Record<string, unknown>>().notNull().default({}),
    readAt: timestamp("read_at", { withTimezone: true }),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    error: text("error"),
    ...timestamps,
  },
  (t) => [index("notification_inbox").on(t.tenantId, t.userId, t.channel, t.createdAt)],
)

export const notificationPreference = pgTable(
  "notification_preference",
  {
    id: id(),
    tenantId: tenantId(),
    userId: text("user_id").notNull(),
    workflow: text("workflow").notNull(),
    channel: text("channel", { enum: CHANNELS }).notNull(),
    enabled: boolean("enabled").notNull(),
    ...timestamps,
  },
  (t) => [uniqueIndex("notification_preference_unique").on(t.tenantId, t.userId, t.workflow, t.channel)],
)
