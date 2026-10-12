# Finance components (web)

Currency/money display and input primitives shared across customer and staff surfaces. No API
calls, no XFAM business logic — every component is props-driven; parents own data, quotes, and math.

| File | What it does |
|---|---|
| `money.tsx` | `formatMoney()` (Intl currency formatting using display minor units) + `minorUnitsFor()` + `<Money>` display (tabular-nums, `dir="ltr"` isolation, optional market-up/down colouring) |
| `currency-flag.tsx` | `<CurrencyFlag>` circle flag by ISO currency code via `assets/flags/circle-flags` + `currencies.json`, `xx` fallback, decorative by default |
| `amount-input.tsx` | `parseAmountInput()` / `toAsciiDigits()` (pure) + `<AmountInput>`: accepts Persian/Arabic-Indic digits and grouping, clamps to the currency's minor units, **always emits a decimal string, never a float** |
| `currency-select.tsx` | `<CurrencySelect>` searchable combobox (flag + code + name) on `@/components/ui/combobox` |
| `currency-pair.tsx` | `<CurrencyPair>` from → to display with an optional swap button |
| `rate-card.tsx` | `<RateBoardRow>` (rate board list row) and `<RateCard>` (hero-size), buy/sell, change indicator, stale state, updated-at |
| `exchange-calculator.tsx` | `<ExchangeCalculator>`: two amount fields + pair + rate/fee lines. Presentational only — no conversion math; wire both `onXAmountChange` handlers to the parent's live quote. `formatRateLabel()` helper for the rate line. |
| `fee-breakdown.tsx` | `<FeeBreakdown>` itemized fee/total list |
| `payment-summary.tsx` | `<PaymentSummary>` amount due + labelled bank/reference fields (uses `Identifier` for IBAN/reference rows) |
| `identifier.tsx` | `groupIdentifier()` / `maskIdentifier()` (pure) + `<Identifier>`: IBAN/Sheba/card/reference in mono, grouped, optional masking, copy-to-clipboard with an `aria-live` status (no toast dependency — wrap with your own `sonner` toast via a copy callback if the product wants one) |

## Dependencies
- `lucide-react` — icons (`Check`, `Copy`, `ArrowLeftRight`, `TrendingUp`, `TrendingDown`)
- `@/components/ui/button`, `@/components/ui/combobox` — shadcn Base UI primitives (built by the ui/ track; `currency-select.tsx` is the only file here that needs them)
- `@/lib/utils` (`cn`) — shadcn's standard clsx + tailwind-merge helper
- `@/assets/flags/circle-flags/currencies.json` — copy the kit's `assets/flags/circle-flags/` folder into the consuming app's `public/flags/` (see `currency-flag.tsx`'s `FLAG_BASE`)

## RTL notes
Amounts and identifiers are always wrapped in `dir="ltr"` so digit grouping/decimal points don't
reverse inside RTL paragraphs — this is required even in FA/AR layouts (isolate, don't mirror
numerals). Layout wrappers (flex gaps, icon order) use logical properties (`me-1`, gap) so the
*surrounding* layout still flips correctly.

## a11y notes
- `CurrencyFlag` renders `alt=""` and `role="presentation"` unless a `label` is passed (decorative by default, per policy).
- `Identifier`'s copy button announces via a visually-hidden `aria-live="polite"` region ("Copied to clipboard").
- `AmountInput` sets `aria-invalid` when parsing fails or the value exceeds `max`; pass `aria-label` since these inputs are usually label-less inline fields.

## Example
```tsx
<ExchangeCalculator
  fromCurrency="USD"
  toCurrency="IRR"
  fromAmount={fromAmount}
  toAmount={toAmount}
  onFromAmountChange={(v) => { setFromAmount(v); setToAmount(v ? String(Number(v) * rate) : "") }}
  onToAmountChange={(v) => { setToAmount(v); setFromAmount(v ? String(Number(v) / rate) : "") }}
  onSwap={() => setPair([toCurrency, fromCurrency])}
  rateLabel={formatRateLabel("USD", "IRR", rate)}
  feeLabel={`Fee: ${formatMoney(fee, "USD")}`}
/>
```

## Source attribution
`currency-select.tsx` follows the Combobox usage pattern from `sources/web/shadcn-ui` (Base UI
registry, MIT, `apps/v4/registry/bases/base/examples/combobox-example.tsx`@f4f366a) — no source
code was copied, only the component composition (`Combobox`/`ComboboxTrigger`/`ComboboxContent`
wiring). All other files in this folder are kit-original.
