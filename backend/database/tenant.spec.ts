import { describe, expect, it } from "vitest"

import { currentTenant, tenantContext, tenantRlsPolicySql } from "./tenant"

describe("tenantRlsPolicySql", () => {
  it("enables and forces RLS with a tenant_id policy for the API role", () => {
    const sql = tenantRlsPolicySql("projects")
    expect(sql).toContain('alter table "projects" enable row level security;')
    expect(sql).toContain('alter table "projects" force row level security;')
    expect(sql).toContain("create policy tenant_isolation on \"projects\" to app_user")
    expect(sql).toContain("current_setting('app.tenant_id', true)")
  })

  it("strips anything that is not an identifier character", () => {
    expect(tenantRlsPolicySql('projects"; drop table users; --')).toContain('"projectsdroptableusers"')
  })
})

describe("tenant context", () => {
  it("throws outside a tenant scope and returns the scope inside one", () => {
    expect(() => currentTenant()).toThrow(/No tenant/)
    tenantContext.run({ tenantId: "org_1", userId: "u_1" }, () => {
      expect(currentTenant()).toEqual({ tenantId: "org_1", userId: "u_1" })
    })
  })
})
