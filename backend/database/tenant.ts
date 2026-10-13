import { AsyncLocalStorage } from "node:async_hooks"

import { sql } from "drizzle-orm"
import type { NodePgDatabase } from "drizzle-orm/node-postgres"

export interface TenantScope {
  tenantId: string
  userId?: string
}

/** Request-scoped tenant/user, set once per request by the authorization guard. */
export const tenantContext = new AsyncLocalStorage<TenantScope>()

export function currentTenant(): TenantScope {
  const scope = tenantContext.getStore()
  if (!scope) throw new Error("No tenant in context: run inside an authenticated, tenant-scoped request or withTenant()")
  return scope
}

type Tx = Parameters<Parameters<NodePgDatabase["transaction"]>[0]>[0]

/**
 * Runs `fn` in a transaction where `app.tenant_id` (and `app.user_id`) are set, so row-level security
 * policies created by `tenantRlsPolicySql` only expose this tenant's rows. `set_config(..., true)` is
 * transaction-local, so pooled connections never leak a tenant to the next request.
 */
export async function withTenant<T>(db: NodePgDatabase, scope: TenantScope, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('app.tenant_id', ${scope.tenantId}, true), set_config('app.user_id', ${scope.userId ?? ""}, true)`)
    return tenantContext.run(scope, () => fn(tx))
  })
}

/**
 * SQL that enables RLS on a tenant table for the API role. Emit it in a migration after the table
 * exists. FORCE makes the policy apply even to the table owner, so a mistake can't bypass it.
 */
export function tenantRlsPolicySql(table: string, role = "app_user"): string {
  const t = table.replace(/[^a-z0-9_]/g, "")
  return [
    `alter table "${t}" enable row level security;`,
    `alter table "${t}" force row level security;`,
    `drop policy if exists tenant_isolation on "${t}";`,
    `create policy tenant_isolation on "${t}" to ${role}`,
    `  using (tenant_id = current_setting('app.tenant_id', true))`,
    `  with check (tenant_id = current_setting('app.tenant_id', true));`,
  ].join("\n")
}
