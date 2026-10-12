# Acquisition report — XFAM design system, UI components and assets

2026-09-28 · Work done in `~/Projects/engineering-kit`. No XFAM application code was touched.
Spec: the acquisition brief plus the XFAM proposal (`Xfam_exchange/proposal/content.py`, the source of the
PDF). There is no separate "Build Roadmap" file in the XFAM repo.
Search order used: XFAM repo → engineering-kit → rest of this machine → upstream.

## Existing and reused

| Item | Existing path | How it was used |
|---|---|---|
| Font registry layout `fonts/<family>/` | `fonts/` | New families added there, not under `assets/fonts/` (extends the existing structure) |
| JetBrains Mono (variable, OFL) | `fonts/jetbrains-mono/` | Reused as the identifier font. Not re-downloaded |
| Phosphor 2.1.1 icons (`ph-bank`, `ph-currency-circle-dollar`, `ph-wallet`, `ph-credit-card`, `ph-receipt`…) | `assets/icons/{business,ecommerce,analytics}/` | Reused. Only 3 missing finance glyphs were added |
| CSS/SVG animation snippets (spinner, shimmer, count-up, pulse) | `assets/animations/` | Reused as the loading/success motion instead of Lottie |
| Kit-original illustrations | `assets/illustrations/` | Reused as the empty-state option. unDraw rejected |
| shadcn/ui Base UI registry, tablecn, Origin UI, KokonutUI, Kiranism, NextCRM, flutter-structure | `sources/…` (already cloned, licences in each `SOURCE.md`) | Used as the base for promoted components. No new source was downloaded |
| Motion primitives | `components/web/motion/` | Left as-is (marketing motion). XFAM uses `motion` 13.4.4 + token durations |
| Curation decisions (Base UI, TanStack Form + zod, Riverpod) | `sources/CURATION.md` | Followed. Decision 5 (TanStack Table v9) flagged below |

The XFAM repo had no UI code, fonts, icons, or packages. It contains only a logo PNG, a PDF, and the proposal, so nothing there to reuse or duplicate.

## Downloaded

| Asset / package | Source | Version | Licence (verified) | Path | Reason |
|---|---|---|---|---|---|
| Vazirmatn (variable ttf + woff2, 4 statics) | github.com/rastikerdar/vazirmatn release zip | 33.003 | OFL-1.1 | `fonts/vazirmatn/` | Persian/Arabic UI, price boards |
| Inter (variable ttf, 4 statics) | github.com/rsms/inter `Inter-4.1.zip` | 4.1 (font 4.001) | OFL-1.1 | `fonts/inter/` | Latin UI, tabular figures, Flutter statics |
| Inter web subsets (latin, latin-ext) | npm `@fontsource-variable/inter` | 5.3.0 | OFL-1.1 | `fonts/inter/Inter-Variable-latin*.woff2` | Small self-hosted web files incl. Turkish |
| IBM Plex Sans Arabic (4 weights ttf + woff2) | github.com/IBM/plex release `@ibm/plex-sans-arabic@1.1.0` (npm package has no TTF) | 1.1.0 | OFL-1.1 (RFN "Plex") | `fonts/ibm-plex-sans-arabic/` | Arabic alternative/fallback |
| Lucide (151 SVG + LICENSE) | npm `lucide-static` | 1.48.0 | ISC | `assets/icons/lucide/` | Primary icon family |
| Phosphor hand-deposit, hand-withdraw, receipt-x | npm `@phosphor-icons/core` | 2.1.1 | MIT | `assets/icons/finance/` | Finance glyphs Lucide lacks |
| Circle Flags (41 SVG + LICENSE) | npm `circle-flags` | 2.8.3 | MIT | `assets/flags/circle-flags/` | Currencies, countries, pairs |

Created in the kit (not downloaded): `tokens/xfam-tokens.json` + `build.mjs` + generated outputs,
`assets/flags/circle-flags/currencies.json`, 42 adapted shadcn Base UI primitives (`components/web/ui/`, MIT
notice kept), web finance/workflow/data-display/feedback/forms/navigation/charts/editor groups, the Flutter
`kit_ui` package, and the `docs/design-system/` docs.

Package versions used by kit code are in `asset-catalog.md`. Every registry version and licence was queried on
2026-09-28: npm registry, and the pub mirror `pub.flutter-io.cn`, because `pub.dev` returns 403 from this machine.

## Skipped as duplicate

| Requested | Existing path |
|---|---|
| JetBrains Mono (`@fontsource/jetbrains-mono`) | `fonts/jetbrains-mono/` (font 2.211; upstream 2.304 — upgrade pending owner decision, since SoftwareService uses it) |
| Phosphor bank / currency / wallet / card icons | `assets/icons/*/ph-*.svg` |
| Vazirmatn from the system | `~/.local/share/fonts/Vazirmatn-*` is sha256-identical to the v33.003 release statics. The release zip was still used because it carries the licence |
| `@fontsource-variable/vazirmatn` | Not needed: the upstream release ships one full `Vazirmatn[wght].woff2` |
| Separate `assets/motion/lottie/` and `assets/fonts/` folders | Extended the existing `assets/animations/` and `fonts/` instead |

## Rejected

| Item | Reason |
|---|---|
| unDraw illustrations | **Licence**: forbids distribution "in packs" and automated downloading |
| useAnimations Lottie set | **Licence**: repo LICENSE is CC-BY with no-redistribution and no-resale clauses (npm's "MIT" is wrong) |
| LottieFiles animations | **Licence unclear** (needs review): full licence text not retrievable, and terms are per file. Process documented in `assets/animations/lottie/README.md` |
| `lucide_icons` (pub) | **Quality**: unpublished since 2023. `lucide_icons_flutter` 3.1.20 used instead |
| `pinput`, `skeletonizer`, `react-dropzone`, `nuqs` as kit dependencies | **Unnecessary dependency**: small native implementations or adapter interfaces instead. Apps may still use them |
| `@tanstack/react-table` v9 for the data table | **Incompatibility**: v9.2.4 exposes the familiar API only under `/legacy`, marked deprecated. The table targets `^8.21.3` until it is ported to v9's `createTable` API |
| Vazirmatn FD/UI/NL/RD variants | **Duplication**: digits come from locale formatting |
| Canvas editor library for the builder | **Premature**: an evaluation plus `useHistory` was delivered. Build in XFAM first (`components/web/editor/README.md`) |

## Recommended reusable components

Full table: `component-catalog.md`. Validated 2026-09-28. Web: all kit files typecheck together under TS strict,
the Vite build passes, and Vitest passes 44/44. Flutter: analyze reports 0 issues, format is clean, and tests pass 30/30.

- **Foundations**: XFAM tokens (54 AA contrast pairs enforced at build, light/dark, tenant brand, 20-status
  map); `buildXfamTheme` + `XfamBrand.fromSeed` (Flutter); shadcn Base UI primitives with RTL + tokens (web).
- **Finance** (web + Flutter): Money/MoneyText, AmountInput/AmountField, CurrencyFlag, CurrencySelect/
  CurrencyPicker, CurrencyPair, RateCard/RateBoardRow, ExchangeCalculator(Card), FeeBreakdown,
  PaymentSummary(Card), Identifier(Text), RateSparkline (web).
- **Workflow** (web + Flutter): StatusBadge, RequestProgress, Stepper/WizardStepper, Timeline/ActivityFeed/
  TimelineList, SlaIndicator, ApprovalActions/ApprovalActionBar, ConfirmDialog/ConfirmSheet.
- **Data and feedback**: DataTable, KpiCard, DescriptionList, NotificationCenter, Empty/Error/Offline states,
  skeletons, toasts.
- **Forms and navigation**: FileDropzone, DocumentPickerTile, OtpField (both), IbanField/CardNumberField,
  FormSection, useMultiStepForm, MobileBottomNav, AccountSwitcher, AdaptiveScaffold, bottom sheet.

These cover the priority screens: rate board, calculator, request wizard, progress tracker, KYC wizard, payment
instructions, customer/staff request detail, staff queues and dashboard, KYC review, payment confirmation,
notification center, and profile/security. The pricing editor, price-board template editor, website builder, and
owner console reuse the primitives + DataTable. Their editor canvases are the main gap.

## Remaining gaps

1. **Phone input** (web + Flutter): needs `react-phone-number-input` / `libphonenumber-js` or a Flutter
   equivalent, chosen in the app.
2. **Canvas/layout editor** for the price-board templates and website builder: the evaluation is done, the component is not built.
3. **Advanced table filters / saved views UI**: use `sources/web/tablecn` + `data-table-filters` when a
   staff screen needs them. The DataTable only exposes the hooks.
4. **Motion content**: no licence-cleared Lottie set. Per-file review needed if the brand wants one.
5. **Illustrations**: only kit-original generic scenes. XFAM-specific empty-state art needs a designer, or
   hand-picked unDraw files kept in the XFAM repo.
6. **JetBrains Mono upgrade** 2.211 → 2.304: owner decision.
7. **Dedicated sidebar palette**: the sidebar uses surface tokens. `--sidebar-*` aliases now exist if a distinct panel
   colour is wanted.
8. **Pre-existing kit issues, not caused by this work**: `tools/kb.py validate` reports 83 errors in the domain knowledge base (chatwoot not
   cloned, shadcn `on_disk` flags stale). The icon library has 30 cross-category duplicate SVGs by design of
   the category layout. Neither was changed here.
