# Persian dates, weekdays and numbers

Policy plus the Intl recipes that implement it with **no date library and no
hand-written calendar maths**. Reference implementation:
[`components/web/i18n/`](../../../components/web/i18n/).

## Policy

| Concern | Rule |
|---|---|
| Storage | Instants as UTC ISO-8601 (`2026-11-21T14:30:00Z`); calendar days as local `YYYY-MM-DD`. Never store Jalali strings. |
| Calendar | Solar Hijri (Jalali) for `fa` via Intl `fa-IR-u-ca-persian`. Gregorian for other locales. |
| Date order | Day → month → year: «۳۰ آبان ۱۴۰۵»; with weekday first: «شنبه ۳۰ آبان». |
| Time | 24-hour «۱۸:۳۰» (`hourCycle: 'h23'`); avoid ق.ظ/ب.ظ. |
| Week | Starts Saturday (شنبه); Friday is the weekend. |
| Digits (display) | Persian ۰–۹ everywhere in `fa`, including weights, reps, durations, dates (`-u-nu-arabext`). |
| Decimal / grouping | «٫» (U+066B) and «٬» (U+066C) from Intl — never hand-insert. |
| Digits (input) | Accept Persian ۰–۹, Arabic-Indic ٠–٩ and ASCII; accept «٫»، «/»، «,» and «.» as decimal mark; normalise before validation; return `undefined`, never `NaN`. |
| Mixed direction | Numbers + units, clocks («۱:۰۵:۰۹»)، ranges, codes → LTR isolate (`<bdi dir="ltr">` / U+2068…U+2069). |
| Units | Words, not symbols: «کیلو»، «پوند»، «سانت»، «دقیقه». Symbols (kg) only inside LTR islands. |

## Intl pitfalls (verified on ICU 74–76, Node 22+/Chrome 130+)

1. `new Intl.DateTimeFormat('fa-IR-u-ca-persian', { dateStyle: 'full' })` →
   «۱۴۰۵ آبان ۳۰, شنبه» — year-first with a Latin comma. **Compose from
   `formatToParts`** instead.
2. `{ month: 'long', year: 'numeric' }` → «۱۴۰۵ آبان». Persian readers expect
   «آبان ۱۴۰۵»; compose from parts.
3. `weekday: 'narrow'` in fa gives unique letters (ش ی د س چ پ ج) — safe for
   week strips. Persian has no weekday abbreviations; lists use full names.
4. Intl writes «پنجشنبه» without ZWNJ; acceptable, but if you hand-write
   weekday names use «پنج‌شنبه»/«سه‌شنبه».
5. A local `YYYY-MM-DD` parsed with `new Date('2026-11-21')` is **UTC
   midnight** and shows the previous day west of UTC. Anchor at local noon.
6. Jalali → Gregorian (for pickers) has no Intl API. Walk days with
   `formatToParts` (see `components/web/forms/calendar.tsx`, `shiftMonth`) —
   still Intl, never a formula.
7. `Number('۱۲')` is `NaN`; `parseFloat('۸۲٫۵')` is `NaN`. Always normalise.

## Tests every Persian product should keep

- 30 Aban 1405 = 2026-11-21 (Saturday); 1 Farvardin 1405 = 2026-03-21;
  29 Esfand 1404 = 2026-03-20 (Nowruz boundary).
- `parseLocaleNumber('۸۲٫۵') === 82.5`, `('۸۲/۵') === 82.5`, `('abc') === undefined`.
- Seven distinct narrow weekday labels.
