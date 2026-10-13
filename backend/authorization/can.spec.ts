import { describe, expect, it } from "vitest"

import { can, parsePermission } from "./can"

describe("can()", () => {
  it("matches exact and wildcard grants", () => {
    expect(can(["project:read"], { resource: "project", action: "read" })).toEqual({ can: true })
    expect(can(["project:*"], { resource: "project", action: "delete" }).can).toBe(true)
    expect(can(["*:*"], { resource: "billing", action: "update" }).can).toBe(true)
    expect(can(["*:read"], { resource: "audit", action: "read" }).can).toBe(true)
  })

  it("denies with a reason", () => {
    expect(can(["project:read"], { resource: "project", action: "delete" })).toEqual({ can: false, reason: "missing permission project:delete" })
    expect(can([], { resource: "project", action: "read" }).can).toBe(false)
  })

  it("rejects malformed permission strings", () => {
    expect(() => parsePermission("project")).toThrow(/resource:action/)
    expect(() => parsePermission("project:read:extra")).toThrow()
    expect(() => parsePermission("Project:Read")).toThrow()
    expect(parsePermission("file-upload:create")).toEqual(["file-upload", "create"])
  })
})
