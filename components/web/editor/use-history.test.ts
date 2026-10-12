import { describe, expect, it } from "vitest"

import { historyReducer } from "./use-history"

function initial(present: number) {
  return { past: [] as number[], present, future: [] as number[] }
}

describe("historyReducer", () => {
  it("set pushes the previous present onto past and clears future", () => {
    let state = initial(0)
    state = historyReducer(state, { type: "set", value: 1, limit: 100 })
    expect(state).toEqual({ past: [0], present: 1, future: [] })
  })

  it("undo moves present back and pushes it onto future", () => {
    let state = { past: [0], present: 1, future: [] as number[] }
    state = historyReducer(state, { type: "undo" })
    expect(state).toEqual({ past: [], present: 0, future: [1] })
  })

  it("undo is a no-op with an empty past", () => {
    const state = initial(0)
    expect(historyReducer(state, { type: "undo" })).toBe(state)
  })

  it("redo moves present forward and pushes it onto past", () => {
    let state = { past: [] as number[], present: 0, future: [1] }
    state = historyReducer(state, { type: "redo" })
    expect(state).toEqual({ past: [0], present: 1, future: [] })
  })

  it("redo is a no-op with an empty future", () => {
    const state = initial(0)
    expect(historyReducer(state, { type: "redo" })).toBe(state)
  })

  it("a new set after undo drops the redo history (branching)", () => {
    let state = { past: [0], present: 1, future: [2] }
    state = historyReducer(state, { type: "set", value: 99, limit: 100 })
    expect(state).toEqual({ past: [0, 1], present: 99, future: [] })
  })

  it("caps past at the given limit", () => {
    let state = initial(0)
    for (let i = 1; i <= 5; i++) {
      state = historyReducer(state, { type: "set", value: i, limit: 3 })
    }
    expect(state.past).toEqual([2, 3, 4])
    expect(state.present).toBe(5)
  })

  it("reset clears both stacks", () => {
    const state = { past: [0, 1], present: 2, future: [3] }
    expect(historyReducer(state, { type: "reset", value: 10 })).toEqual({ past: [], present: 10, future: [] })
  })

  it("replace only changes present, leaving history untouched", () => {
    const state = { past: [0], present: 1, future: [2] }
    expect(historyReducer(state, { type: "replace", value: 42 })).toEqual({ past: [0], present: 42, future: [2] })
  })
})
