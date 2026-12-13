# i18n (web) — typed catalogs + Persian formatting

**Problem.** Persian products need typed translation keys (missing strings
caught by `tsc`), Jalali dates and Persian digits without a date library,
and number inputs that don't return `NaN` for «۸۲٫۵».

| File | What |
|---|---|
| `message-types.ts` | `Shape<typeof en>` (every locale must match the reference catalog's keys) and `Paths<T>` (dotted, typed `MessageKey`). Plural leaves `{ one?, other }`. |
| `format-fa.ts` | Framework-free: `formatDate` (6 styles, composed from Intl parts), `formatTime` (24h), `weekdayShort/Long`, `weekStart`, `formatNumber`, `formatClock`, `isolate`. |
| `digits.ts` | `toLatinDigits`, `toPersianDigits`, `parseLocaleNumber` (any digit system; `٫ / , .` decimal; `undefined` not `NaN`). |
| `format-fa.test.ts` | Jalali boundary + digit tests (Vitest). |

**Dependencies.** None (Intl with full ICU). React only if you add a provider.

**Integration.** Reference implementation with a provider, `t()`, plural
selection, `<Num>/<Ltr>` bidi islands and per-namespace catalogs:
Ritualift `src/i18n/` (2026-11). Typical layout:
`src/i18n/messages/en/<ns>.ts` (`as const`) + `fa/<ns>.ts` typed
`Shape<typeof En>`; `t(key: Paths<typeof en>, params)`.

**vs `components/web/finance/amount-input.tsx`.** Its `parseAmountInput()` is
money-specific (minor units, currency grouping). Use `parseLocaleNumber` for
measurements, weights, counts.

**Adapt.** Add locales to `DATE_TAG/NUMBER_TAG`; keep calendar maths in Intl.
Writing rules and glossaries: `docs/localization/persian/`.
