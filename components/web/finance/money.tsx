import currencies from "@/assets/flags/circle-flags/currencies.json"
import { cn } from "@/lib/utils"

export type MinorUnitsMap = typeof currencies.currencies

/** ISO minor units for a currency code, falling back to 2 (matches most ISO 4217 entries). */
export function minorUnitsFor(currencyCode: string): number {
  const entry = (currencies.currencies as Record<string, { flag: string; minorUnits: number }>)[
    currencyCode.toUpperCase()
  ]
  return entry?.minorUnits ?? 2
}

export interface FormatMoneyOptions {
  /** BCP 47 locale, e.g. "fa-IR", "en-GB". Defaults to "en-US". */
  locale?: string
  /** Show the leading currency sign via Intl (code, symbol, or narrowSymbol). Omit to return a bare number string. */
  currencyDisplay?: "code" | "symbol" | "narrowSymbol" | "none"
  /** Force a sign for positive values too (+12.00). */
  signDisplay?: "auto" | "always" | "never" | "exceptZero"
}

/**
 * Formats a decimal-string or number amount for a currency using its display minor units
 * (not always the ISO value — see currencies.json, e.g. IRR shows 0 decimals).
 */
export function formatMoney(amount: string | number, currencyCode: string, options: FormatMoneyOptions = {}): string {
  const { locale = "en-US", currencyDisplay = "symbol", signDisplay = "auto" } = options
  const minorUnits = minorUnitsFor(currencyCode)
  const value = typeof amount === "string" ? Number(amount) : amount

  if (currencyDisplay === "none") {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: minorUnits,
      maximumFractionDigits: minorUnits,
      signDisplay,
    }).format(value)
  }

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currencyCode.toUpperCase(),
    currencyDisplay: currencyDisplay === "narrowSymbol" ? "narrowSymbol" : currencyDisplay,
    minimumFractionDigits: minorUnits,
    maximumFractionDigits: minorUnits,
    signDisplay,
  }).format(value)
}

export interface MoneyProps extends FormatMoneyOptions {
  amount: string | number
  currency: string
  className?: string
  /** Colour by sign: green for positive, red for negative (uses the market-up/down tokens). */
  colorBySign?: boolean
}

/**
 * Displays a formatted currency amount. Always isolated with dir="ltr" and tabular-nums so
 * digit grouping and decimals stay stable when embedded inside RTL text.
 */
export function Money({ amount, currency, className, colorBySign, ...options }: MoneyProps) {
  const value = typeof amount === "string" ? Number(amount) : amount
  const formatted = formatMoney(amount, currency, options)

  return (
    <span
      dir="ltr"
      className={cn(
        "tabular-nums font-mono",
        colorBySign && value > 0 && "text-market-up",
        colorBySign && value < 0 && "text-market-down",
        className,
      )}
    >
      {formatted}
    </span>
  )
}
