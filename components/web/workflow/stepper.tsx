import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

export interface StepperStep {
  key: string
  label: string
  description?: string
}

export type StepState = "complete" | "current" | "upcoming" | "error"

export interface StepperProps {
  steps: StepperStep[]
  /** Key of the current step; steps before it are "complete" unless overridden by `stateOverrides`. */
  currentKey: string
  stateOverrides?: Partial<Record<string, StepState>>
  orientation?: "horizontal" | "vertical"
  className?: string
}

function stateFor(step: StepperStep, index: number, currentIndex: number, overrides?: Partial<Record<string, StepState>>): StepState {
  if (overrides?.[step.key]) return overrides[step.key]!
  if (index < currentIndex) return "complete"
  if (index === currentIndex) return "current"
  return "upcoming"
}

const DOT_CLASSES: Record<StepState, string> = {
  complete: "bg-success text-success-fg border-success",
  current: "bg-brand text-brand-fg border-brand",
  upcoming: "bg-surface text-fg-subtle border-border",
  error: "bg-danger text-danger-fg border-danger",
}

/** Generic multi-step wizard header. Vertical on narrow viewports, horizontal on wide ones by default. */
export function Stepper({ steps, currentKey, stateOverrides, orientation = "horizontal", className }: StepperProps) {
  const currentIndex = steps.findIndex((s) => s.key === currentKey)

  return (
    <ol
      className={cn(
        "flex",
        orientation === "horizontal" ? "flex-row items-start" : "flex-col gap-4",
        className,
      )}
    >
      {steps.map((step, index) => {
        const state = stateFor(step, index, currentIndex, stateOverrides)
        const isLast = index === steps.length - 1
        return (
          <li
            key={step.key}
            className={cn("flex", orientation === "horizontal" ? "flex-1 flex-col items-center text-center" : "flex-row gap-3")}
            aria-current={state === "current" ? "step" : undefined}
          >
            <div className={cn("flex items-center", orientation === "horizontal" ? "w-full" : "flex-col")}>
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-caption font-semibold",
                  DOT_CLASSES[state],
                )}
              >
                {state === "complete" ? <Check className="size-4" aria-hidden="true" /> : index + 1}
              </span>
              {!isLast && (
                <span
                  className={cn(
                    "bg-border",
                    orientation === "horizontal" ? "mx-2 h-0.5 flex-1" : "my-1 h-6 w-0.5",
                    state === "complete" && "bg-success",
                  )}
                  aria-hidden="true"
                />
              )}
            </div>
            <div className={cn("mt-2", orientation === "vertical" && "mt-0 pb-4")}>
              <p className={cn("text-caption font-medium", state === "current" ? "text-fg" : "text-fg-muted")}>{step.label}</p>
              {step.description && <p className="text-micro text-fg-subtle">{step.description}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
