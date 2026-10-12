import { ArrowLeftRight } from "lucide-react"

import { cn } from "@/lib/utils"

import { CurrencyFlag } from "./currency-flag"

export interface CurrencyPairProps {
  from: string
  to: string
  onSwap?: () => void
  fromLabel?: string
  toLabel?: string
  className?: string
}

/** From → to currency display with an optional swap button between the two. */
export function CurrencyPair({ from, to, onSwap, fromLabel, toLabel, className }: CurrencyPairProps) {
  return (
    <div dir="ltr" className={cn("flex items-center gap-2 text-body font-mono text-fg", className)}>
      <span className="flex items-center gap-1.5">
        <CurrencyFlag currency={from} label={fromLabel} />
        {from}
      </span>
      {onSwap ? (
        <button
          type="button"
          onClick={onSwap}
          aria-label="Swap currencies"
          className="rounded-full border border-border p-1 text-fg-muted transition-colors hover:bg-surface-sunken hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeftRight className="size-3.5" />
        </button>
      ) : (
        <ArrowLeftRight className="size-3.5 text-fg-subtle" aria-hidden="true" />
      )}
      <span className="flex items-center gap-1.5">
        <CurrencyFlag currency={to} label={toLabel} />
        {to}
      </span>
    </div>
  )
}
