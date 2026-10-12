"use client"

import { useCallback, useReducer } from "react"

export interface UseHistoryOptions {
  /** Caps the past stack so long editing sessions don't grow memory unbounded. */
  limit?: number
}

interface HistoryState<T> {
  past: T[]
  present: T
  future: T[]
}

type HistoryAction<T> =
  | { type: "set"; value: T; limit: number }
  | { type: "replace"; value: T }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "reset"; value: T }

/** Exported for direct unit testing — the same reducer `useHistory` drives via `useReducer`. */
export function historyReducer<T>(state: HistoryState<T>, action: HistoryAction<T>): HistoryState<T> {
  switch (action.type) {
    case "set":
      return { past: [...state.past, state.present].slice(-action.limit), present: action.value, future: [] }
    case "replace":
      return { ...state, present: action.value }
    case "undo": {
      if (state.past.length === 0) return state
      const previous = state.past[state.past.length - 1]!
      return { past: state.past.slice(0, -1), present: previous, future: [state.present, ...state.future] }
    }
    case "redo": {
      if (state.future.length === 0) return state
      const [next, ...rest] = state.future
      return { past: [...state.past, state.present], present: next!, future: rest }
    }
    case "reset":
      return { past: [], present: action.value, future: [] }
  }
}

export interface UseHistoryResult<T> {
  state: T
  /** Pushes a new state onto the undo stack and clears any redo history (a fresh edit branches off). */
  set: (next: T | ((prev: T) => T)) => void
  /** Replaces the current state without touching the undo/redo stacks (e.g. a transient drag preview). */
  replace: (next: T | ((prev: T) => T)) => void
  undo: () => void
  redo: () => void
  canUndo: boolean
  canRedo: boolean
  reset: (next: T) => void
}

/**
 * Generic undo/redo reducer for editor state (a price-board layout, a website builder's element
 * tree, any canvas-library-agnostic JSON). Kept independent of the canvas library — see
 * `editor/README.md` for how it plugs into react-grid-layout / React Flow state.
 */
export function useHistory<T>(initialState: T, { limit = 100 }: UseHistoryOptions = {}): UseHistoryResult<T> {
  const [state, dispatch] = useReducer(historyReducer<T>, { past: [], present: initialState, future: [] })

  const set = useCallback(
    (next: T | ((prev: T) => T)) =>
      dispatch({ type: "set", value: typeof next === "function" ? (next as (prev: T) => T)(state.present) : next, limit }),
    [state.present, limit],
  )
  const replace = useCallback(
    (next: T | ((prev: T) => T)) => dispatch({ type: "replace", value: typeof next === "function" ? (next as (prev: T) => T)(state.present) : next }),
    [state.present],
  )
  const undo = useCallback(() => dispatch({ type: "undo" }), [])
  const redo = useCallback(() => dispatch({ type: "redo" }), [])
  const reset = useCallback((next: T) => dispatch({ type: "reset", value: next }), [])

  return {
    state: state.present,
    set,
    replace,
    undo,
    redo,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    reset,
  }
}
