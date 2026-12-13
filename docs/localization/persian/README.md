# Persian localization pack

Reusable knowledge for shipping a Persian (fa-IR, RTL) product that reads as
if a native product writer built it.

| File | What |
|---|---|
| [`writing-guide.md`](writing-guide.md) | Voice, register, anti-calque rules, banned translator tells, typography (ZWNJ, ی/ک, punctuation) |
| [`ui-terminology.md`](ui-terminology.md) | Approved generic UI vocabulary |
| [`fitness-glossary.md`](fitness-glossary.md) | Gym/training/body terms + exercise names |
| [`dates-and-numbers.md`](dates-and-numbers.md) | Jalali + digit policy, Intl recipes and pitfalls, must-have tests |
| [`../../design-system/rtl.md`](../../design-system/rtl.md) | Layout/RTL rules (logical properties, icons, bidi islands, charts) |
| [`../../../components/web/i18n/`](../../../components/web/i18n/) | Code: typed message catalogs, `t()`, Persian formatters, digit parsing |
| [`../../../fonts/persian/`](../../../fonts/persian/) | Which Persian font for what (Vazirmatn text, Estedad display) |

**Problem it solves.** Machine-translated Persian (formal «می‌باشد/نمایید»,
word-order calques, broken ZWNJ), Gregorian dates in a Jalali culture,
`NaN` from Persian digits, and RTL layouts that only right-align text.

**How to use.** Copy the glossary tables into the product's own
`docs/i18n/`; extend them there. Copy `components/web/i18n/` into the
project's `src/i18n/` and adapt (locales, namespaces). Never import the kit
by filesystem path.

**Assumptions.** Browser/Node Intl with full ICU (all evergreen browsers,
Node ≥ 18). React for the provider/bidi helpers; the formatters are framework-free.

**Origin.** Ritualift (2026-11-21), kit-original.
