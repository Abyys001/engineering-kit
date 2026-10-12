import currencies from "@/assets/flags/circle-flags/currencies.json"
import { cn } from "@/lib/utils"

const FLAG_BASE = "/flags/circle-flags"

/** Circle-flags file stem (ISO 3166-1 alpha-2, lower case) for a currency code, or the unknown fallback. */
export function flagForCurrency(currencyCode: string): string {
  const entry = (currencies.currencies as Record<string, { flag: string }>)[currencyCode.toUpperCase()]
  return entry?.flag ?? currencies.fallbackFlag
}

export interface CurrencyFlagProps {
  currency: string
  size?: number
  className?: string
  /** Pass a name (e.g. "US Dollar") for meaningful alt text; omit to render decoratively (alt=""). */
  label?: string
}

/**
 * Circle flag for an ISO currency code. Serves SVGs from the kit's
 * assets/flags/circle-flags — copy that folder to the consuming app's public/flags.
 */
export function CurrencyFlag({ currency, size = 20, className, label }: CurrencyFlagProps) {
  const flag = flagForCurrency(currency)
  return (
    <img
      src={`${FLAG_BASE}/${flag}.svg`}
      width={size}
      height={size}
      alt={label ?? ""}
      role={label ? undefined : "presentation"}
      className={cn("inline-block shrink-0 rounded-full", className)}
      loading="lazy"
    />
  )
}
