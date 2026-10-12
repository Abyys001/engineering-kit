import { describe, expect, it } from "vitest"

import { getSlaState } from "./sla-indicator"

const NOW = new Date("2026-09-28T12:00:00Z")

describe("getSlaState", () => {
  it("is ok when well before the due time", () => {
    const dueAt = new Date("2026-09-28T13:00:00Z")
    expect(getSlaState(dueAt, { now: NOW })).toBe("ok")
  })

  it("is at-risk inside the warning window", () => {
    const dueAt = new Date("2026-09-28T12:20:00Z")
    expect(getSlaState(dueAt, { now: NOW, atRiskWindowMinutes: 30 })).toBe("at-risk")
  })

  it("is breached once the due time has passed", () => {
    const dueAt = new Date("2026-09-28T11:59:00Z")
    expect(getSlaState(dueAt, { now: NOW })).toBe("breached")
  })

  it("is breached exactly at the due time", () => {
    expect(getSlaState(NOW, { now: NOW })).toBe("breached")
  })

  it("respects a custom at-risk window", () => {
    const dueAt = new Date("2026-09-28T13:00:00Z")
    expect(getSlaState(dueAt, { now: NOW, atRiskWindowMinutes: 90 })).toBe("at-risk")
  })
})
