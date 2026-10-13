// The API sends money as { minor: "<integer minor units>", currency }. Floats never touch an amount:
// parsing and formatting go through the decimal string. All supported currencies use 2 decimals here.
const DECIMALS = 2

/** "1,250.5" → "125050". Returns null for anything that is not a non-negative amount with ≤ 2 decimals. */
export function toMinor(input: string): string | null {
  const clean = input.trim().replace(/[,\s]/g, "")
  const m = /^(\d{1,16})(?:\.(\d{1,2}))?$/.exec(clean)
  if (!m) return null
  const [, whole = "0", frac = ""] = m
  return `${whole}${frac.padEnd(DECIMALS, "0")}`.replace(/^0+(?=\d)/, "")
}

export function formatMinor(minor: string, currency: string, locale = "en-IE"): string {
  const negative = minor.startsWith("-")
  const digits = minor.replace("-", "").padStart(DECIMALS + 1, "0")
  const whole = digits.slice(0, -DECIMALS)
  const frac = digits.slice(-DECIMALS)
  // Format the whole part with BigInt so large budgets stay exact, then attach the fraction.
  const parts = new Intl.NumberFormat(locale, { style: "currency", currency }).formatToParts(0)
  const grouped = new Intl.NumberFormat(locale).format(BigInt(whole))
  const decimal = parts.find((p) => p.type === "decimal")?.value ?? "."
  const symbol = parts.find((p) => p.type === "currency")?.value ?? currency
  return `${negative ? "-" : ""}${symbol}${grouped}${decimal}${frac}`
}
