"use client"

import { useId, useState } from "react"

import { cn } from "@/lib/utils"

import { minorUnitsFor } from "./money"

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹"
const ARABIC_INDIC_DIGITS = "٠١٢٣٤٥٦٧٨٩"

/** Maps Persian/Arabic-Indic digits to ASCII; leaves ASCII digits untouched. */
export function toAsciiDigits(input: string): string {
  return input.replace(/[۰-۹٠-٩]/g, (char) => {
    const persianIndex = PERSIAN_DIGITS.indexOf(char)
    if (persianIndex !== -1) return String(persianIndex)
    return String(ARABIC_INDIC_DIGITS.indexOf(char))
  })
}

/**
 * Parses locale-formatted user input into a plain decimal string ("1234.5"), never a float,
 * so callers can hand it straight to a decimal-safe API. Strips grouping separators
 * (",", ".", " ", "٬", "،" used as thousands marks) and normalizes the decimal point.
 * Returns null when the input isn't a valid amount for the currency's minor units.
 */
export function parseAmountInput(rawInput: string, currencyCode: string): string | null {
  const ascii = toAsciiDigits(rawInput)
    .replace(/[٬،]/g, ",") // Arabic thousands separator / Arabic comma
    .replace(/٫/g, ".") // Arabic decimal separator
    .trim()
  if (ascii === "") return null

  // Normalize: keep digits, treat the last "." or "," as the decimal separator, drop the rest as grouping.
  const cleaned = ascii.replace(/[^\d.,]/g, "")
  if (cleaned === "") return null

  const lastDot = cleaned.lastIndexOf(".")
  const lastComma = cleaned.lastIndexOf(",")
  const decimalIndex = Math.max(lastDot, lastComma)

  let integerPart: string
  let fractionPart: string
  if (decimalIndex === -1) {
    integerPart = cleaned
    fractionPart = ""
  } else {
    integerPart = cleaned.slice(0, decimalIndex)
    fractionPart = cleaned.slice(decimalIndex + 1)
  }

  integerPart = integerPart.replace(/[.,]/g, "")
  fractionPart = fractionPart.replace(/[.,]/g, "")

  if (integerPart === "" && fractionPart === "") return null
  if (integerPart === "") integerPart = "0"

  const minorUnits = minorUnitsFor(currencyCode)
  if (fractionPart.length > minorUnits) {
    fractionPart = fractionPart.slice(0, minorUnits)
  }

  if (!/^\d+$/.test(integerPart) || (fractionPart !== "" && !/^\d+$/.test(fractionPart))) {
    return null
  }

  const normalizedInteger = String(BigInt(integerPart))
  return fractionPart === "" ? normalizedInteger : `${normalizedInteger}.${fractionPart}`
}

/** True when the decimal string exceeds `maxMinorUnits` minor units of `maxAmount`. */
export function exceedsMax(decimalValue: string, maxAmount: string | number): boolean {
  return Number(decimalValue) > Number(maxAmount)
}

export interface AmountInputProps {
  id?: string
  value: string
  onChange: (decimalValue: string) => void
  currency: string
  locale?: string
  max?: string | number
  placeholder?: string
  disabled?: boolean
  className?: string
  "aria-label"?: string
  autoFocus?: boolean
}

/**
 * Locale-aware money input. Accepts Persian/Arabic-Indic digit entry, tolerates grouping
 * separators, clamps to the currency's minor units, and always calls `onChange` with a
 * decimal string (never a float) so callers stay precision-safe.
 */
export function AmountInput({
  id,
  value,
  onChange,
  currency,
  locale = "en-US",
  max,
  placeholder,
  disabled,
  className,
  autoFocus,
  ...aria
}: AmountInputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const [invalid, setInvalid] = useState(false)

  const displayValue =
    value === ""
      ? ""
      : new Intl.NumberFormat(locale, { maximumFractionDigits: minorUnitsFor(currency), useGrouping: false }).format(
          Number(value),
        )

  return (
    <input
      id={inputId}
      type="text"
      inputMode="decimal"
      dir="ltr"
      autoFocus={autoFocus}
      disabled={disabled}
      placeholder={placeholder}
      value={displayValue}
      aria-invalid={invalid || undefined}
      aria-label={aria["aria-label"]}
      className={cn(
        "h-10 w-full rounded-md border border-border bg-surface px-3 text-body tabular-nums font-mono text-fg outline-none",
        "focus-visible:ring-2 focus-visible:ring-ring",
        invalid && "border-danger-border",
        className,
      )}
      onChange={(event) => {
        const raw = event.target.value
        if (raw === "") {
          setInvalid(false)
          onChange("")
          return
        }
        const parsed = parseAmountInput(raw, currency)
        if (parsed === null) {
          setInvalid(true)
          return
        }
        setInvalid(max !== undefined && exceedsMax(parsed, max))
        onChange(parsed)
      }}
    />
  )
}
