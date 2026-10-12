"use client"

import { useState } from "react"

export interface MultiStepFormOptions<TStep extends string> {
  steps: readonly TStep[]
  initialStep?: TStep
  /** Validate the given step before advancing past it — wire this to your TanStack Form
   * instance, e.g. `() => form.validateAllFields("submit")` filtered to that step's fields. */
  validateStep?: (step: TStep) => boolean | Promise<boolean>
}

/**
 * Step-navigation state for a multi-step wizard (KYC, exchange request, pricing editor).
 * Deliberately doesn't own field state or validation itself — pair it with `@tanstack/react-form`
 * (+ zod schemas per step) and pass that form's per-step validity into `validateStep`.
 */
export function useMultiStepForm<TStep extends string>({ steps, initialStep, validateStep }: MultiStepFormOptions<TStep>) {
  const [index, setIndex] = useState(() => (initialStep ? steps.indexOf(initialStep) : 0))
  const [visited, setVisited] = useState<Set<TStep>>(() => new Set([steps[Math.max(index, 0)]!]))
  const [validating, setValidating] = useState(false)

  const currentStep = steps[index]!

  async function next() {
    if (index >= steps.length - 1) return false
    if (validateStep) {
      setValidating(true)
      const valid = await validateStep(currentStep)
      setValidating(false)
      if (!valid) return false
    }
    const nextIndex = index + 1
    setIndex(nextIndex)
    setVisited((prev) => new Set(prev).add(steps[nextIndex]!))
    return true
  }

  function back() {
    if (index === 0) return
    setIndex(index - 1)
  }

  /** Jump directly to a step, but only if it's already been visited (no skipping ahead). */
  function goTo(step: TStep) {
    if (!visited.has(step)) return
    setIndex(steps.indexOf(step))
  }

  return {
    currentStep,
    currentIndex: index,
    isFirstStep: index === 0,
    isLastStep: index === steps.length - 1,
    visitedSteps: visited,
    validating,
    next,
    back,
    goTo,
  }
}
