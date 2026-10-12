import { statusPhases, type StatusPhase } from "@/lib/xfam-status"

import { Stepper, type StepState } from "./stepper"

export interface RequestProgressProps {
  /** Current phase from `statusPhases`. */
  currentPhase: StatusPhase
  /** True when the request ended in a non-success terminal state (rejected/expired/cancelled). */
  errored?: boolean
  /** i18n label per phase, e.g. `(phase) => t(\`phase.${phase}\`)`. */
  labelForPhase: (phase: StatusPhase) => string
  orientation?: "horizontal" | "vertical"
  className?: string
}

/** Phase stepper for an exchange request, built from `statusPhases` (request → …→ done). */
export function RequestProgress({ currentPhase, errored, labelForPhase, orientation = "horizontal", className }: RequestProgressProps) {
  const steps = statusPhases.map((phase) => ({ key: phase, label: labelForPhase(phase) }))
  const currentIndex = statusPhases.indexOf(currentPhase)

  const overrides: Partial<Record<string, StepState>> = {}
  if (errored) overrides[currentPhase] = "error"

  return (
    <Stepper
      steps={steps}
      currentKey={currentPhase}
      stateOverrides={currentIndex === statusPhases.length - 1 && !errored ? { done: "complete" } : overrides}
      orientation={orientation}
      className={className}
    />
  )
}
