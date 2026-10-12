import { describe, expect, it } from "vitest"

import { exceedsMax, parseAmountInput, toAsciiDigits } from "./amount-input"

describe("toAsciiDigits", () => {
  it("converts Persian digits", () => {
    expect(toAsciiDigits("۱۲۳۴۵")).toBe("12345")
  })

  it("converts Arabic-Indic digits", () => {
    expect(toAsciiDigits("٠١٢٣٤")).toBe("01234")
  })

  it("leaves ASCII digits untouched", () => {
    expect(toAsciiDigits("12345")).toBe("12345")
  })
})

describe("parseAmountInput", () => {
  it("parses a plain amount", () => {
    expect(parseAmountInput("1234", "USD")).toBe("1234")
  })

  it("parses Persian digits with grouping", () => {
    // Trailing zeros in the typed fraction are preserved (decimal-string, not a rounded float).
    expect(parseAmountInput("۱٬۲۳۴٫۵۰", "USD")).toBe("1234.50")
  })

  it("strips thousands separators", () => {
    expect(parseAmountInput("1,234,567.89", "USD")).toBe("1234567.89")
  })

  it("clamps fraction digits to the currency's minor units", () => {
    expect(parseAmountInput("10.12345", "USD")).toBe("10.12")
    expect(parseAmountInput("10.12345", "JPY")).toBe("10")
    expect(parseAmountInput("10.12345", "KWD")).toBe("10.123")
  })

  it("never returns a float-lossy result for large integers", () => {
    expect(parseAmountInput("9007199254740995", "USD")).toBe("9007199254740995")
  })

  it("returns null for invalid input", () => {
    expect(parseAmountInput("abc", "USD")).toBeNull()
    expect(parseAmountInput("", "USD")).toBeNull()
    expect(parseAmountInput("   ", "USD")).toBeNull()
  })

  it("treats a leading decimal as zero point something", () => {
    expect(parseAmountInput(".5", "USD")).toBe("0.5")
  })
})

describe("exceedsMax", () => {
  it("flags amounts above the max", () => {
    expect(exceedsMax("100.01", "100")).toBe(true)
    expect(exceedsMax("100", "100")).toBe(false)
    expect(exceedsMax("99.99", 100)).toBe(false)
  })
})
