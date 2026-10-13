import { describe, expect, it } from "vitest"

import { defineWorkflow, getWorkflow, listWorkflows, shouldDeliver } from "./workflows"

describe("workflows", () => {
  const wf = defineWorkflow<{ name: string }>({
    key: "test.welcome",
    name: "Welcome",
    critical: ["email"],
    steps: [
      { channel: "in_app", render: (p) => ({ title: `Hi ${p.name}`, body: "Welcome" }) },
      { channel: "email", render: (p) => ({ title: `Welcome, ${p.name}`, body: "Glad you're here" }) },
    ],
  })

  it("registers and lists workflows with their channels", () => {
    expect(getWorkflow("test.welcome")).toBeDefined()
    expect(listWorkflows()).toContainEqual({ key: "test.welcome", name: "Welcome", channels: ["in_app", "email"] })
    expect(wf.steps[0]!.render({ name: "Ana" }).title).toBe("Hi Ana")
  })

  it("respects opt-outs except on critical channels", () => {
    expect(shouldDeliver(wf as never, "in_app", undefined)).toBe(true)
    expect(shouldDeliver(wf as never, "in_app", false)).toBe(false)
    expect(shouldDeliver(wf as never, "email", false)).toBe(true)
  })

  it("rejects invalid or duplicate keys", () => {
    expect(() => defineWorkflow({ key: "Bad Key", name: "x", steps: [] })).toThrow(/invalid/)
    expect(() => defineWorkflow({ key: "test.welcome", name: "x", steps: [] })).toThrow(/already/)
  })
})
