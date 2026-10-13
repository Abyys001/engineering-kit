import "dotenv/config"

import { readFileSync } from "node:fs"
import { resolve } from "node:path"

import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

import { createAuth } from "../modules/authentication/auth"
import { withTenant } from "../modules/database/tenant"
import { project } from "../projects/schema"

/**
 * Loads the fabricated general-saas example (knowledge/synthetic-examples) as a demo tenant:
 * organization, members with mapped roles, and a few projects. Idempotent by email/slug.
 * Every account gets DEMO_PASSWORD (default for local dev only).
 */
const ROLE_MAP: Record<string, string> = { tenant_owner: "owner", tenant_admin: "admin", tenant_member: "member" }

interface Example {
  workspace: { name: string; slug: string }
  members: { email: string; role: string }[]
}

async function main() {
  const kitRoot = resolve(__dirname, "../../../../..")
  const example = JSON.parse(readFileSync(resolve(kitRoot, "knowledge/synthetic-examples/general-saas/workspace-lifecycle.json"), "utf8")) as Example
  const ownerPool = new Pool({ connectionString: process.env.DATABASE_URL })
  const appPool = new Pool({ connectionString: process.env.DATABASE_APP_URL })
  const password = process.env.DEMO_PASSWORD ?? "demo-password-123"
  const auth = createAuth({
    db: drizzle(ownerPool, { casing: "snake_case" }),
    secret: process.env.BETTER_AUTH_SECRET!,
    baseURL: process.env.BETTER_AUTH_URL!,
    trustedOrigins: [process.env.WEB_ORIGIN!],
    appName: process.env.APP_NAME ?? "App",
    requireEmailVerification: false,
    rateLimit: false,
    sendEmail: async () => {},
  })
  try {
    const owner = example.members.find((m) => m.role === "tenant_owner")!
    const ids = new Map<string, string>()
    for (const m of example.members) {
      const found = await ownerPool.query<{ id: string }>('select id from "user" where email = $1', [m.email])
      const id = found.rows[0]?.id ?? (await auth.api.signUpEmail({ body: { email: m.email, password, name: m.email.split("@")[0]! } })).user.id
      await ownerPool.query('update "user" set email_verified = true where id = $1', [id])
      ids.set(m.email, id)
    }
    const existing = await ownerPool.query<{ id: string }>("select id from organization where slug = $1", [example.workspace.slug])
    const orgId =
      existing.rows[0]?.id ??
      (await auth.api.createOrganization({ body: { name: example.workspace.name, slug: example.workspace.slug, userId: ids.get(owner.email)! } }))!.id
    for (const m of example.members.filter((x) => x !== owner)) {
      const isMember = await ownerPool.query("select 1 from member where organization_id = $1 and user_id = $2", [orgId, ids.get(m.email)])
      if (!isMember.rowCount) await auth.api.addMember({ body: { organizationId: orgId, userId: ids.get(m.email)!, role: (ROLE_MAP[m.role] ?? "member") as "member" } })
    }
    const db = drizzle(appPool, { casing: "snake_case" })
    await withTenant(db, { tenantId: orgId, userId: ids.get(owner.email) }, async (tx) => {
      const count = await tx.$count(project)
      if (count) return
      await tx.insert(project).values([
        { tenantId: orgId, name: "Spring kite catalogue", description: "New season product line", budgetMinor: 1_850_000n, budgetCurrency: "USD" },
        { tenantId: orgId, name: "Dealer portal", description: "Self-service ordering for dealers", budgetMinor: 4_200_000n, budgetCurrency: "USD" },
        { tenantId: orgId, name: "Warehouse move", budgetMinor: 950_000n, budgetCurrency: "USD" },
      ])
    })
    console.log(`demo tenant "${example.workspace.name}" ready — sign in as ${owner.email} / ${password}`)
  } finally {
    await ownerPool.end()
    await appPool.end()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
