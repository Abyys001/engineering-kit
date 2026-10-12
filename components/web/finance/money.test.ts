import { describe, expect, it } from "vitest"

import { formatMoney, minorUnitsFor } from "./money"

describe("minorUnitsFor", () => {
  it("reads ISO minor units from currencies.json", () => {
    expect(minorUnitsFor("USD")).toBe(2)
    expect(minorUnitsFor("KWD")).toBe(3)
    expect(minorUnitsFor("IRR")).toBe(0)
  })

  it("is case-insensitive and falls back to 2 for unknown codes", () => {
    expect(minorUnitsFor("usd")).toBe(2)
    expect(minorUnitsFor("XXX")).toBe(2)
  })
})

describe("formatMoney", () => {
  it("formats with currency symbol and minor units", () => {
    expect(formatMoney(1234.5, "USD", { locale: "en-US" })).toBe("$1,234.50")
  })

  it("respects zero-decimal currencies", () => {
    // Intl inserts a non-breaking space (U+00A0) between an ISO currency code and the amount.
    expect(formatMoney(1500000, "IRR", { locale: "en-US", currencyDisplay: "code" })).toBe("IRR 1,500,000")
  })

  it("respects three-decimal currencies", () => {
    expect(formatMoney(10, "KWD", { locale: "en-US", currencyDisplay: "code" })).toBe("KWD 10.000")
  })

  it("accepts string amounts", () => {
    expect(formatMoney("99.9", "USD", { locale: "en-US" })).toBe("$99.90")
  })

  it("can render a bare number without a currency sign", () => {
    expect(formatMoney(1234.5, "USD", { locale: "en-US", currencyDisplay: "none" })).toBe("1,234.50")
  })

  it("supports Persian locale digits", () => {
    const formatted = formatMoney(1000, "IRR", { locale: "fa-IR", currencyDisplay: "none" })
    expect(formatted).toMatch(/[۰-۹]/)
  })

  it("supports forced sign display", () => {
    expect(formatMoney(12, "USD", { locale: "en-US", signDisplay: "always" })).toBe("+$12.00")
  })
})
