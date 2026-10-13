import "dotenv/config"

import { drizzle } from "drizzle-orm/node-postgres"
import { migrate } from "drizzle-orm/node-postgres/migrator"
import { Client } from "pg"

/**
 * 1) Ensure the least-privilege API role from DATABASE_APP_URL exists (password from env, never in SQL
 *    files). 2) Apply drizzle/ migrations as the owner (DATABASE_URL).
 */
async function main() {
  const ownerUrl = process.env.DATABASE_URL
  const appUrl = process.env.DATABASE_APP_URL
  if (!ownerUrl || !appUrl) throw new Error("DATABASE_URL and DATABASE_APP_URL are required")
  const app = new URL(appUrl)
  const role = decodeURIComponent(app.username)
  if (!/^[a-z_][a-z0-9_]{0,62}$/.test(role)) throw new Error(`unsafe role name ${role}`)

  const client = new Client({ connectionString: ownerUrl })
  await client.connect()
  try {
    const exists = await client.query("select 1 from pg_roles where rolname = $1", [role])
    const password = decodeURIComponent(app.password)
    // Identifiers can't be parameterised; the role name is validated above and the password is quoted by Postgres.
    const quoted = (await client.query("select quote_literal($1) as q", [password])).rows[0].q as string
    await client.query(`${exists.rowCount ? "alter" : "create"} role ${role} login nosuperuser nobypassrls password ${quoted}`)
    await migrate(drizzle(client), { migrationsFolder: "drizzle" })
    console.log(`migrations applied; API role "${role}" ready`)
  } finally {
    await client.end()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
