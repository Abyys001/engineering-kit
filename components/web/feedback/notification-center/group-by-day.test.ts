import { describe, expect, it } from "vitest"

import { groupByDay } from "./group-by-day"
import type { NotificationItem } from "./types"

const NOW = new Date("2026-09-28T15:00:00")

function item(id: string, createdAt: string): NotificationItem {
  return { id, title: id, createdAt, read: false }
}

describe("groupByDay", () => {
  it("labels today and yesterday specially", () => {
    const groups = groupByDay(
      [item("a", "2026-09-28T09:00:00"), item("b", "2026-09-27T09:00:00"), item("c", "2026-09-20T09:00:00")],
      { now: NOW },
    )
    expect(groups.map((g) => g.label)).toEqual(["Today", "Yesterday", "September 20, 2026"])
  })

  it("groups same-day items together in encounter order", () => {
    const groups = groupByDay([item("a", "2026-09-28T09:00:00"), item("b", "2026-09-28T11:00:00")], { now: NOW })
    expect(groups).toHaveLength(1)
    expect(groups[0]!.items.map((i) => i.id)).toEqual(["a", "b"])
  })

  it("returns an empty array for no items", () => {
    expect(groupByDay([], { now: NOW })).toEqual([])
  })
})
