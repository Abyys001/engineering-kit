import { describe, expect, it } from "vitest"

import { canonical, chainHash, type ChainEvent, firstBrokenLink, GENESIS } from "./chain"

const ev = (seq: number, data: Record<string, unknown> = {}): ChainEvent => ({
  tenantId: "org_1", seq, actorId: "u_1", action: "project.update", targetType: "project", targetId: "p1", data, createdAt: `2026-10-13T00:00:0${seq}.000Z`,
})

function build(events: ChainEvent[]) {
  let prev = GENESIS
  return events.map((e) => {
    const hash = chainHash(prev, e)
    const row = { ...e, prevHash: prev, hash }
    prev = hash
    return row
  })
}

describe("audit hash chain", () => {
  it("canonicalises key order", () => {
    expect(canonical({ b: 1, a: { d: 2, c: [3, { f: 4, e: 5 }] } })).toBe('{"a":{"c":[3,{"e":5,"f":4}],"d":2},"b":1}')
    expect(chainHash(GENESIS, ev(1, { x: 1, y: 2 }))).toBe(chainHash(GENESIS, ev(1, { y: 2, x: 1 })))
  })

  it("verifies an intact chain", () => {
    expect(firstBrokenLink(build([ev(1), ev(2), ev(3)]))).toBe(-1)
  })

  it("detects edits, deletions and reordering", () => {
    const rows = build([ev(1), ev(2, { name: "a" }), ev(3)])
    expect(firstBrokenLink(rows.map((r, i) => (i === 1 ? { ...r, data: { name: "b" } } : r)))).toBe(1)
    expect(firstBrokenLink([rows[0]!, rows[2]!])).toBe(1)
    expect(firstBrokenLink([rows[1]!, rows[0]!, rows[2]!])).toBe(0)
  })
})
