import { cn } from "@/lib/utils"

export type SlaState = "ok" | "at-risk" | "breached"

export interface SlaStateOptions {
  /** Minutes before `dueAt` when the item flips from "ok" to "at-risk". Default 30. */
  atRiskWindowMinutes?: number
  now?: Date
}

/** Derives an SLA state from a due time: ok / at-risk (inside the warning window) / breached (past due). */
export function getSlaState(dueAt: Date, options: SlaStateOptions = {}): SlaState {
  const { atRiskWindowMinutes = 30, now = new Date() } = options
  const minutesRemaining = (dueAt.getTime() - now.getTime()) / 60_000
  if (minutesRemaining <= 0) return "breached"
  if (minutesRemaining <= atRiskWindowMinutes) return "at-risk"
  return "ok"
}

const STATE_CLASSES: Record<SlaState, string> = {
  ok: "bg-success-subtle text-success-subtle-fg border-success-border",
  "at-risk": "bg-warning-subtle text-warning-subtle-fg border-warning-border",
  breached: "bg-danger-subtle text-danger-subtle-fg border-danger-border",
}

export interface SlaIndicatorProps {
  dueAt: Date
  atRiskWindowMinutes?: number
  now?: Date
  /** e.g. `(state) => ({ ok: "On track", "at-risk": "Due soon", breached: "Overdue" }[state])`. */
  labelForState: (state: SlaState) => string
  className?: string
}

/** SLA badge: derives ok/at-risk/breached from a due timestamp. */
export function SlaIndicator({ dueAt, atRiskWindowMinutes, now, labelForState, className }: SlaIndicatorProps) {
  const state = getSlaState(dueAt, { atRiskWindowMinutes, now })
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-caption font-medium", STATE_CLASSES[state], className)}>
      {labelForState(state)}
    </span>
  )
}
