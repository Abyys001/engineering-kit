# RTL (Persian, Arabic)

XFAM ships EN, FA, AR, DE, ES, FR, TR. RTL is a first-class layout, not a mirror applied at the end.

## Rules

1. **Logical properties only.** Web: `ms-/me-/ps-/pe-/start-/end-/text-start/rounded-s/border-e`. Never
   `ml-/mr-/left-/right-/text-left`. Flutter: `EdgeInsetsDirectional`, `AlignmentDirectional`,
   `BorderRadiusDirectional`, `PositionedDirectional`.
2. **Set direction at the root** from the locale: `<html lang="fa" dir="rtl">`. Flutter's
   `MaterialApp(locale:)` plus `GlobalMaterialLocalizations` gives `Directionality` automatically.
3. **Mirror directional icons**: chevrons, arrows, "back", "next", send, undo/redo. Web: `rtl:-scale-x-100`.
   Flutter: `Icon(…, textDirection:)` or `Transform.flip(flipX: isRtl)`. **Don't mirror**: clocks, check marks,
   media play, charts' time axis, logos, flags, currency symbols, the `arrow-left-right` swap icon.
4. **Numbers, amounts, identifiers, and codes are LTR islands** inside RTL text: `<bdi>` / `dir="ltr"` /
   `unicode-bidi: isolate` on web, `Directionality(textDirection: TextDirection.ltr)` in Flutter. Otherwise
   `-1,250.00 GBP` reorders.
5. **Digits** follow the locale (typography.md). Inputs accept Persian (۰–۹), Arabic-Indic (٠–٩), and ASCII
   digits and normalize them before validation.
6. **Currency pairs read in the user's direction**: in RTL, "from" sits on the right and the arrow
   points left. Use the logical `ArrowRight` icon (mirrors) rather than hard-coding a direction.
7. **Tables**: the first column is on the right in RTL, and numeric columns stay end-aligned (`text-end`),
   which puts them on the left in RTL. Sort and filter icons mirror their position, not their glyph.
8. **Charts**: time axes stay left→right in every locale (the financial convention). Axis labels and legends
   use the locale's digits.
9. **Dates**: Jalali (Solar Hijri) for `fa` where the tenant requires it. Web: Intl
   `fa-IR-u-ca-persian` with no library (`components/web/i18n/format-fa.ts`, picker
   `components/web/forms/calendar.tsx`; pitfalls in `docs/localization/persian/dates-and-numbers.md`),
   or `date-fns-jalali` + `react-day-picker` when the project already uses date-fns. Flutter: `shamsi_date` for conversion + a Jalali picker.
   Store UTC ISO-8601, and convert only for display.
10. **Mixed-script names**: a Latin name in Persian UI renders in Vazirmatn's Latin, with no font switch. User-entered
    text gets `dir="auto"`.
11. **Line height**: 1.6 for RTL scripts, via `:lang()` (web) and the locale (Flutter).
12. **No case, no tracking in Persian.** `uppercase` and `letter-spacing` break joins. Products that use
    Tailwind `uppercase`/`tracking-*` for Latin eyebrows neutralise them with an unlayered
    `:lang(fa) :is(.uppercase, .tracking-wider…) { text-transform: none; letter-spacing: 0 }`.
13. **Fonts per document language**: route Tailwind font utilities through runtime variables
    (`@theme inline { --font-sans: var(--f-sans) }`, `:root:lang(fa) { --f-sans: 'Vazirmatn', … }`) so
    one class set serves both scripts. `@theme inline` alone bakes the literal and cannot switch.
14. **Formatted strings with numbers + units** (`۱۵ کیلو × ۱۲`) in joined lists: isolate each item
    (`<bdi>` or U+2068…U+2069), not the whole list — otherwise neighbours swap places in RTL.

## Testing

- Every component story and widget test renders once with `dir="rtl" lang="fa"`
  (web) or `Directionality(textDirection: TextDirection.rtl)` (Flutter).
- Pseudo-check: long German labels (≈ +35 % width), Persian with ZWNJ (نیم‌فاصله), and Arabic with tashkeel.
- Screen readers: amounts must read correctly in both directions (test with TalkBack in fa).
