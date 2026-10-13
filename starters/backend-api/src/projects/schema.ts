import { index, pgTable, text } from "drizzle-orm/pg-core"

import { id, money, softDelete, tenantId, timestamps } from "../modules/database/columns"

/** Example tenant-scoped resource showing the kit conventions end to end. */
export const project = pgTable(
  "project",
  {
    id: id(),
    tenantId: tenantId(),
    name: text("name").notNull(),
    description: text("description"),
    ...money("budget"),
    ...timestamps,
    ...softDelete,
  },
  (t) => [index("project_tenant").on(t.tenantId)],
)
