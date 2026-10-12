import { Minus, TrendingDown, TrendingUp } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export interface KpiCardProps {
  label: string
  value: ReactNode
  /** Signed percentage or amount change vs. `comparisonLabel`'s period. */
  delta?: number
  /** e.g. "vs last week". Required alongside `delta` so the comparison basis is never implicit. */
  comparisonLabel?: string
  deltaFormat?: (delta: number) => string
  icon?: ReactNode
  className?: string
}

const defaultDeltaFormat = (delta: number) => `${delta > 0 ? "+" : ""}${delta}%`

/** Single KPI figure with a trend delta against a stated comparison period. Compose, don't grid 4 of these by default. */
export function KpiCard({ label, value, delta, comparisonLabel, deltaFormat = defaultDeltaFormat, icon, className }: KpiCardProps) {
  const trend = delta == null ? null : delta > 0 ? "up" : delta < 0 ? "down" : "flat"

  return (
    <div className={cn("flex flex-col gap-2 rounded-lg border border-border bg-surface p-4", className)}>
      <div className="flex items-center justify-between">
        <span className="text-caption text-fg-subtle">{label}</span>
        {icon}
      </div>
      <span className="text-title-lg font-semibold tabular-nums text-fg">{value}</span>
      {delta != null && (
        <div
          dir="ltr"
          className={cn(
            "flex items-center gap-1 text-caption tabular-nums",
            trend === "up" && "text-market-up",
            trend === "down" && "text-market-down",
            trend === "flat" && "text-fg-subtle",
          )}
        >
          {trend === "up" && <TrendingUp className="size-3.5" aria-hidden="true" />}
          {trend === "down" && <TrendingDown className="size-3.5" aria-hidden="true" />}
          {trend === "flat" && <Minus className="size-3.5" aria-hidden="true" />}
          <span>{deltaFormat(delta)}</span>
          {comparisonLabel && <span className="text-fg-subtle">{comparisonLabel}</span>}
        </div>
      )}
    </div>
  )
}
