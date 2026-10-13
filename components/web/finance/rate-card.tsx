import { TrendingDown, TrendingUp } from "lucide-react"

import { cn } from "@/lib/utils"

import { CurrencyFlag } from "./currency-flag"
import { formatMoney } from "./money"

export interface RateRowProps {
  base: string
  quote: string
  buy: number
  sell: number
  /** Signed change since the previous tick, in quote currency. */
  change?: number
  updatedAt: Date
  /** No fresh tick within the product's staleness window. */
  stale?: boolean
  locale?: string
  className?: string
}

function formatUpdatedAt(date: Date, locale: string) {
  return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(date)
}

/** One row of a rate board / rate list: pair, buy/sell, change indicator, freshness. */
export function RateBoardRow({ base, quote, buy, sell, change, updatedAt, stale, locale = "en-US", className }: RateRowProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-[auto_1fr_auto_auto_auto] items-center gap-3 rounded-md border border-border bg-surface px-3 py-2",
        stale && "opacity-60",
        className,
      )}
    >
      <CurrencyFlag currency={base} />
      <span className="font-mono text-body text-fg">
        {base}/{quote}
      </span>
      <span dir="ltr" className="text-end font-mono tabular-nums text-body text-fg-muted">
        {formatMoney(buy, quote, { locale, currencyDisplay: "none" })}
      </span>
      <span dir="ltr" className="text-end font-mono tabular-nums text-body text-fg">
        {formatMoney(sell, quote, { locale, currencyDisplay: "none" })}
      </span>
      <span
        dir="ltr"
        className={cn(
          "flex items-center justify-end gap-1 text-caption tabular-nums",
          change == null ? "text-fg-subtle" : change > 0 ? "text-market-up" : change < 0 ? "text-market-down" : "text-fg-subtle",
        )}
      >
        {change != null && change > 0 && <TrendingUp className="size-3.5" aria-hidden="true" />}
        {change != null && change < 0 && <TrendingDown className="size-3.5" aria-hidden="true" />}
        {stale ? "stale" : formatUpdatedAt(updatedAt, locale)}
      </span>
    </div>
  )
}

export interface RateCardProps extends Omit<RateRowProps, "className"> {
  className?: string
}

/** Larger single-pair rate summary card (e.g. rate board hero, exchange calculator header). */
export function RateCard({ base, quote, buy, sell, change, updatedAt, stale, locale = "en-US", className }: RateCardProps) {
  return (
    <div className={cn("rounded-lg border border-border bg-surface p-4", stale && "opacity-70", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CurrencyFlag currency={base} size={24} />
          <CurrencyFlag currency={quote} size={24} />
          <span className="font-mono text-title text-fg">
            {base}/{quote}
          </span>
        </div>
        {stale && <span className="rounded-sm bg-neutral-subtle px-2 py-0.5 text-micro text-neutral-subtle-fg">Stale</span>}
      </div>
      <dl dir="ltr" className="mt-3 grid grid-cols-2 gap-3 font-mono tabular-nums">
        <div>
          <dt className="text-caption text-fg-subtle">Buy</dt>
          <dd className="text-title-lg text-fg">{formatMoney(buy, quote, { locale, currencyDisplay: "none" })}</dd>
        </div>
        <div>
          <dt className="text-caption text-fg-subtle">Sell</dt>
          <dd className="text-title-lg text-fg">{formatMoney(sell, quote, { locale, currencyDisplay: "none" })}</dd>
        </div>
      </dl>
      <p className="mt-2 flex items-center gap-2 text-caption text-fg-subtle">
        {change != null && change !== 0 && (
          <span
            dir="ltr"
            className={cn("flex items-center gap-1 tabular-nums", change > 0 ? "text-market-up" : "text-market-down")}
          >
            {change > 0 ? <TrendingUp className="size-3.5" aria-hidden="true" /> : <TrendingDown className="size-3.5" aria-hidden="true" />}
            {change > 0 ? "+" : "−"}
            {formatMoney(Math.abs(change), quote, { locale, currencyDisplay: "none" })}
          </span>
        )}
        <span>Updated {formatUpdatedAt(updatedAt, locale)}</span>
      </p>
    </div>
  )
}
