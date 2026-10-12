import { Line, LineChart, ResponsiveContainer } from "recharts"

import { cn } from "@/lib/utils"

export interface RateSparklinePoint {
  timestamp: string | number
  value: number
}

export interface RateSparklineProps {
  data: RateSparklinePoint[]
  /** Market-up/down colouring vs. a fixed colour — pass false for a neutral trend line. */
  colorBySign?: boolean
  width?: number | string
  height?: number
  className?: string
  /** Summarizes the trend for screen readers, e.g. "USD/IRR up 1.2% over the last 24 hours". */
  summary: string
}

/** Tiny axis-less trend line for a rate history — not a full chart. Use `@/components/ui/chart` (Recharts) for anything with axes/tooltips/legends. */
export function RateSparkline({ data, colorBySign = true, width = 96, height = 32, className, summary }: RateSparklineProps) {
  const trendUp = data.length > 1 && (data.at(-1)?.value ?? 0) >= (data.at(0)?.value ?? 0)
  const stroke = colorBySign ? (trendUp ? "var(--color-market-up)" : "var(--color-market-down)") : "var(--color-fg-muted)"

  return (
    <div role="img" aria-label={summary} className={cn("inline-block", className)} style={{ width, height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
          <Line type="monotone" dataKey="value" stroke={stroke} strokeWidth={1.5} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
