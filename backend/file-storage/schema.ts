import { bigint, index, jsonb, pgTable, text, uniqueIndex } from "drizzle-orm/pg-core"

import { id, tenantId, timestamps } from "../database/columns"

export const FILE_STATUSES = ["pending", "scanning", "clean", "infected", "failed"] as const
export type FileStatus = (typeof FILE_STATUSES)[number]

export const file = pgTable(
  "file",
  {
    id: id(),
    tenantId: tenantId(),
    key: text("key").notNull(),
    filename: text("filename").notNull(),
    contentType: text("content_type").notNull(),
    sizeBytes: bigint("size_bytes", { mode: "number" }).notNull(),
    status: text("status", { enum: FILE_STATUSES }).notNull().default("pending"),
    /** `{ "320": "<key>", "1024": "<key>" }` for images once variants exist. */
    variants: jsonb("variants").$type<Record<string, string>>().notNull().default({}),
    createdBy: text("created_by"),
    ...timestamps,
  },
  (t) => [uniqueIndex("file_key").on(t.key), index("file_tenant").on(t.tenantId)],
)
