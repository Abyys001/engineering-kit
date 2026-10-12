import { cn } from "@/lib/utils"

import { Money } from "./money"

export interface FeeLine {
  label: string
  amount: string | number
  /** Show as a deduction (−) rather than a plain line item. */
  deduction?: boolean
}

export interface FeeBreakdownProps {
  lines: FeeLine[]
  currency: string
  total: string | number
  totalLabel?: string
  locale?: string
  className?: string
}

/** Itemized fee/total breakdown for a quote, request, or receipt. */
export function FeeBreakdown({ lines, currency, total, totalLabel = "Total", locale = "en-US", className }: FeeBreakdownProps) {
  return (
    <dl className={cn("flex flex-col gap-1.5 text-body", className)}>
      {lines.map((line) => (
        <div key={line.label} className="flex items-center justify-between gap-4">
          <dt className="text-fg-muted">{line.label}</dt>
          <dd>
            {line.deduction && <span className="me-1 text-fg-subtle">−</span>}
            <Money amount={line.amount} currency={currency} locale={locale} className="text-fg" />
          </dd>
        </div>
      ))}
      <div className="flex items-center justify-between gap-4 border-t border-border pt-1.5 font-semibold">
        <dt className="text-fg">{totalLabel}</dt>
        <dd>
          <Money amount={total} currency={currency} locale={locale} className="text-fg" />
        </dd>
      </div>
    </dl>
  )
}
