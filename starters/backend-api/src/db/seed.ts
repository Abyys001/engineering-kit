import "dotenv/config"

import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

import { PermissionsService } from "../modules/permissions/permissions.service"

/** Idempotent: system role templates. Demo tenants/data come from knowledge/synthetic-examples (see README). */
async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  try {
    await new PermissionsService(drizzle(pool, { casing: "snake_case" })).seedDefaults()
    console.log("seeded system roles")
  } finally {
    await pool.end()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
