import { cn } from "@/lib/utils"

import { AmountInput } from "./amount-input"
import { CurrencyPair } from "./currency-pair"
import { formatMoney } from "./money"

export interface ExchangeCalculatorProps {
  fromCurrency: string
  toCurrency: string
  fromAmount: string
  toAmount: string
  onFromAmountChange: (value: string) => void
  onToAmountChange: (value: string) => void
  onSwap?: () => void
  /** e.g. "1 USD = 42,500 IRR" — parent computes and formats it. */
  rateLabel: string
  /** e.g. "Fee: 12.50 USD" — omit when there's no fee line for this quote. */
  feeLabel?: string
  locale?: string
  disabled?: boolean
  className?: string
}

/**
 * Presentational two-field exchange calculator: from/to amounts, currency pair, rate and
 * fee lines. Does no conversion math itself — the parent owns the quote and wires both
 * amount fields (e.g. editing "from" recomputes "to" from the live rate).
 */
export function ExchangeCalculator({
  fromCurrency,
  toCurrency,
  fromAmount,
  toAmount,
  onFromAmountChange,
  onToAmountChange,
  onSwap,
  rateLabel,
  feeLabel,
  locale = "en-US",
  disabled,
  className,
}: ExchangeCalculatorProps) {
  return (
    <div className={cn("flex flex-col gap-3 rounded-lg border border-border bg-surface p-4", className)}>
      <CurrencyPair from={fromCurrency} to={toCurrency} onSwap={onSwap} />
      <div className="flex flex-col gap-1">
        <label className="text-caption text-fg-subtle">You send</label>
        <AmountInput
          value={fromAmount}
          onChange={onFromAmountChange}
          currency={fromCurrency}
          locale={locale}
          disabled={disabled}
          aria-label={`Amount in ${fromCurrency}`}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-caption text-fg-subtle">Recipient gets</label>
        <AmountInput
          value={toAmount}
          onChange={onToAmountChange}
          currency={toCurrency}
          locale={locale}
          disabled={disabled}
          aria-label={`Amount in ${toCurrency}`}
        />
      </div>
      <div className="flex flex-col gap-0.5 border-t border-border pt-2 text-caption text-fg-muted">
        <span>{rateLabel}</span>
        {feeLabel && <span>{feeLabel}</span>}
      </div>
    </div>
  )
}

/** Convenience formatter for the rate line: "1 USD = 42,500 IRR". */
export function formatRateLabel(fromCurrency: string, toCurrency: string, rate: number, locale = "en-US") {
  return `1 ${fromCurrency} = ${formatMoney(rate, toCurrency, { locale, currencyDisplay: "none" })} ${toCurrency}`
}
