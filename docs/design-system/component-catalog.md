# Component catalog

Status: **promoted** = in the kit, typechecked/analyzed and built (2026-09-28) · **source** = use the listed
`sources/` path when needed (not promoted) · **gap** = nothing suitable yet.
Web paths are under `components/web/` and Flutter paths under `components/flutter/lib/src/`. Flutter widgets are
exported from `package:kit_ui/kit_ui.dart`.

Validation run (2026-10-13, reproducible in `docs/design-system/showcase`): web — every `components/web` file
typechecks together (`tsc`, strict + `noUncheckedIndexedAccess`, 0 errors), `vite build` succeeds, Vitest 88/88,
Playwright 3/3. Flutter — `flutter analyze` 0 issues, `flutter test` 34/34.

Web deps come from `components/web/ui/README.md` (primitives) and each group's README. Flutter deps: `intl`,
`flutter_svg`, `lucide_icons_flutter` only. "RTL ✓" means logical properties plus mirrored directional icons.
"Dark ✓" means tokens only, with no hard-coded colours.

## Web primitives (`ui/`) — shadcn/ui Base UI, adapted

| Components | Path | Deps | Status | RTL | Dark |
|---|---|---|---|---|---|
| button (variants + `loading`), badge (neutral/info/success/warning/danger/brand/outline), input, textarea, label, field, input-group, input-otp, select, combobox, checkbox, radio-group, switch, toggle, toggle-group | `ui/*.tsx` | `@base-ui/react` 1.8.0, `class-variance-authority`, `input-otp` | promoted | ✓ | ✓ |
| dialog, alert-dialog, sheet (`side="start|end"`), drawer (vaul), popover, dropdown-menu, tooltip, command | `ui/*.tsx` | `@base-ui/react`, `vaul` 1.1.2, `cmdk` 1.1.1 | promoted | ✓ | ✓ |
| card, table, tabs, breadcrumb, pagination, separator, scroll-area, avatar, progress, kbd, item, skeleton, spinner, empty, alert, sonner, calendar, chart, sidebar | `ui/*.tsx` | `sonner`, `next-themes`, `react-day-picker` 10, `recharts` 3 | promoted | ✓ | ✓ |

Example: `<Button loading={isPending}>Confirm</Button>` · `<Badge variant="warning">…</Badge>` ·
`<Sheet><SheetContent side="end">…</SheetContent></Sheet>`. Copy map and upstream revision: `ui/README.md`.
Overlays rely on `tw-animate-css` 1.4.0 (imported in the app's global CSS).

## Navigation

| Component | Platform | Path | Purpose | Status | Example | RTL | Dark |
|---|---|---|---|---|---|---|---|
| Sidebar (collapsible, mobile sheet) | web | `ui/sidebar.tsx` | Staff and owner console shell | promoted | shadcn `SidebarProvider` / `Sidebar side="start"` | ✓ | ✓ |
| Sidebar layouts (16) / dashboard shell | web | `sources/web/shadcn-ui/source/apps/v4/registry/bases/base/blocks/sidebar-*`, `dashboard-01` | Pick a layout per surface | source | — | adapt | adapt |
| MobileBottomNav | web | `navigation/mobile-bottom-nav.tsx` | ≤ 5 tabs, safe-area inset, router-agnostic `renderLink` | promoted | `<MobileBottomNav items={tabs} activeKey="rates" />` | ✓ | ✓ |
| AccountSwitcher | web | `navigation/account-switcher.tsx` | Tenant/branch switcher | promoted | `<AccountSwitcher accounts={tenants} activeId={id} onSwitch={set} />` | ✓ | ✓ |
| Command palette | web | `ui/command.tsx` (cmdk) | ⌘K staff actions and search | promoted | shadcn `CommandDialog` | ✓ | ✓ |
| Breadcrumbs, tabs | web | `ui/breadcrumb.tsx`, `ui/tabs.tsx` | Contextual navigation | promoted | shadcn API | ✓ | ✓ |
| AdaptiveScaffold | flutter | `navigation/adaptive_scaffold.dart` | Bottom `NavigationBar` < 600, `NavigationRail` ≥ 600, go_router shell via builder | promoted | `AdaptiveScaffold(destinations: …, selectedIndex: i, onDestinationSelected: go, bodyBuilder: (_) => shell)` | ✓ | ✓ |

## Forms

| Component | Platform | Path | Purpose | Status | Example | RTL | Dark |
|---|---|---|---|---|---|---|---|
| Field, Input, Select, Combobox, Checkbox, Radio, Switch, Textarea | web | `ui/` | Base controls | promoted | shadcn API | ✓ | ✓ |
| FormSection | web | `forms/form-section.tsx` | Titled group in long forms | promoted | `<FormSection title="Bank account">…</FormSection>` | ✓ | ✓ |
| useMultiStepForm | web | `forms/use-multi-step-form.ts` | Step state for TanStack Form + zod wizards | promoted | see `forms/README.md` | n/a | n/a |
| OtpField | web | `forms/otp-field.tsx` | Forces LTR, accepts pasted Persian/Arabic digits | promoted | `<OtpField value={v} onChange={setV} length={6} />` | ✓ | ✓ |
| FileDropzone | web | `forms/file-dropzone.tsx` | Drag/drop + click, accept/size checks, caller-driven progress, previews | promoted | `<FileDropzone files={f} onFilesAdded={add} onFileRemove={rm} accept={["image/*","application/pdf"]} />` | ✓ | ✓ |
| Date picker (Jalali) | web | `ui/calendar.tsx` + `date-fns-jalali` | Persian calendar | promoted (primitive) | react-day-picker Persian mode | ✓ | ✓ |
| Phone input | web | — | E.164 + country | gap: use `react-phone-number-input` (MIT) or `libphonenumber-js` 1.13.14 (MIT) in the app | — | — | — |
| OtpField | flutter | `forms/otp_field.dart` | Native OTP, `AutofillHints.oneTimeCode`, digit normalization | promoted | `OtpField(length: 6, onCompleted: verify)` | ✓ | ✓ |
| FormSection | flutter | `forms/form_section.dart` | Titled group | promoted | `FormSection(title: …, children: […])` | ✓ | ✓ |
| DocumentPickerTile | flutter | `forms/document_picker_tile.dart` | KYC/payment evidence tile: picked file, preview, progress, error. Picking is an app callback | promoted | `DocumentPickerTile(title: …, status: s, onPick: pickWithImagePicker)` | ✓ | ✓ |
| IbanField, CardNumberField (+ formatters) | flutter | `forms/identifier_fields.dart`, `forms/formatters.dart` | Grouped, LTR identifier entry | promoted | `IbanField(onChanged: setIban)` | ✓ | ✓ |

## Data display

| Component | Platform | Path | Purpose | Status | Example | RTL | Dark |
|---|---|---|---|---|---|---|---|
| DataTable | web | `data-display/data-table/` | Sorting, pagination, selection + bulk bar, expandable rows, density 36/44/56, sticky header, empty/loading/error, URL-state adapter interface | promoted | see `data-display/README.md` | ✓ | ✓ |
| Advanced filters / saved views | web | `sources/web/tablecn`, `sources/web/data-table-filters` | Linear-style filter builder | source | — | adapt | adapt |
| DescriptionList | web | `data-display/description-list.tsx` | Label/value pairs for request detail | promoted | `<DescriptionList items={rows} columns={2} />` | ✓ | ✓ |
| Timeline / audit log | web | `workflow/timeline.tsx`, `workflow/activity-feed.tsx` | See Workflow | promoted | — | ✓ | ✓ |
| TimelineList | flutter | `workflow/timeline_list.dart` | Activity/audit entries | promoted | — | ✓ | ✓ |

## Finance

| Component | Platform | Path | Purpose | Status | Example | RTL | Dark |
|---|---|---|---|---|---|---|---|
| formatMoney / Money | web | `finance/money.tsx` | Locale digits, per-currency minor units, tabular, LTR-isolated, optional sign colour | promoted | `<Money amount="1250.5" currency="GBP" />` | ✓ | ✓ |
| CurrencyFlag | web | `finance/currency-flag.tsx` | Circle flag by currency, `xx` fallback | promoted | `<CurrencyFlag currency="EUR" size={20} />` | n/a | ✓ |
| AmountInput | web | `finance/amount-input.tsx` | Accepts ۰–۹/٠–٩/ASCII, grouping, max, returns a decimal **string** | promoted | `<AmountInput value={v} onChange={setV} currency="IRR" locale="fa-IR" />` | ✓ | ✓ |
| CurrencySelect | web | `finance/currency-select.tsx` | Searchable combobox with flag + code + name | promoted | `<CurrencySelect currencies={list} value={c} onValueChange={setC} />` | ✓ | ✓ |
| CurrencyPair | web | `finance/currency-pair.tsx` | From → to + swap | promoted | `<CurrencyPair from="GBP" to="IRR" onSwap={swap} />` | ✓ | ✓ |
| RateCard / RateBoardRow | web | `finance/rate-card.tsx` | Buy/sell, change, updated-at, stale state | promoted | `<RateBoardRow base="USD" quote="IRR" buy={…} sell={…} updatedAt={d} />` | ✓ | ✓ |
| ExchangeCalculator | web | `finance/exchange-calculator.tsx` | Presentational: two amounts, pair, rate and fee lines; parent supplies the quote | promoted | see `finance/README.md` | ✓ | ✓ |
| FeeBreakdown, PaymentSummary | web | `finance/fee-breakdown.tsx`, `finance/payment-summary.tsx` | Fee lines + total; payment instructions summary | promoted | `<FeeBreakdown lines={fees} currency="GBP" total="4.50" />` | ✓ | ✓ |
| Identifier | web | `finance/identifier.tsx` | IBAN/Sheba/card/reference: mono, grouped, masked, copy with live region | promoted | `<Identifier value={iban} masked copyable />` | ✓ | ✓ |
| RateSparkline | web | `charts/rate-sparkline.tsx` | Tiny trend line, market up/down colour, `aria` summary | promoted | `<RateSparkline data={pts} summary="Up 1.2% today" />` | ✓ | ✓ |
| Money / MoneyText | flutter | `finance/money.dart`, `finance/money_text.dart` | Same rules as web | promoted | `MoneyText(Money(amount: '1250.50', currency: 'GBP', minorUnits: 2))` | ✓ | ✓ |
| AmountField | flutter | `finance/amount_field.dart` | Formatter: digit normalization, grouping, max decimals, decimal String | promoted | `AmountField(currency: 'IRR', onChanged: setAmount)` | ✓ | ✓ |
| CurrencyFlag, CurrencyPicker, CurrencyPairRow | flutter | `finance/currency_flag.dart`, `currency_picker.dart`, `currency_pair_row.dart` | Flag (app assets), searchable sheet, pair + swap | promoted | — | ✓ | ✓ |
| RateCard, ExchangeCalculatorCard, FeeBreakdown, PaymentSummaryCard | flutter | `finance/*.dart` | Rate board, calculator, fees, payment summary | promoted | — | ✓ | ✓ |
| IdentifierText | flutter | `finance/identifier_text.dart` | Mono, grouped, masked, copy + SnackBar + semantics | promoted | `IdentifierText(iban, masked: true)` | ✓ | ✓ |
| Balance card, buy/sell toggle | both | — | Compose from Money + card / toggle-group; no separate component yet | gap (compose) | — | — | — |

## Workflow

| Component | Platform | Path | Purpose | Status | Example | RTL | Dark |
|---|---|---|---|---|---|---|---|
| StatusBadge | web | `workflow/status-badge.tsx` | 20 request statuses → tone + Lucide icon + label (from generated `lib/xfam-status.ts`) | promoted | `<StatusBadge status="kyc_pending" label={t("status.kyc_pending")} />` | ✓ | ✓ |
| RequestProgress | web | `workflow/request-progress.tsx` | Phase tracker (request → done), error state, horizontal/vertical | promoted | `<RequestProgress currentPhase="payment" labelForPhase={t} />` | ✓ | ✓ |
| Stepper | web | `workflow/stepper.tsx` | Generic wizard header (KYC, exchange wizard) | promoted | `<Stepper steps={s} currentKey="documents" />` | ✓ | ✓ |
| Timeline, ActivityFeed | web | `workflow/timeline.tsx`, `workflow/activity-feed.tsx` | Audit trail, request history | promoted | `<Timeline entries={events} />` | ✓ | ✓ |
| SlaIndicator | web | `workflow/sla-indicator.tsx` | ok / at-risk / breached from `dueAt` | promoted | `<SlaIndicator dueAt={d} labelForState={t} />` | ✓ | ✓ |
| ApprovalActions | web | `workflow/approval-actions.tsx` | Approve / reject (reason required) / request info | promoted | `<ApprovalActions onApprove={a} onReject={r} onRequestInfo={i} />` | ✓ | ✓ |
| ConfirmDialog | web | `workflow/confirm-dialog.tsx` | Confirmation; dangerous variant needs a typed phrase | promoted | `<ConfirmDialog open={o} onOpenChange={setO} title=… description=… onConfirm={go} />` | ✓ | ✓ |
| Assignment control, review queue layout | web | compose `ui/combobox` + DataTable; `sources/dashboards/nextcrm` for patterns | Staff queues | gap (compose) | — | — | — |
| StatusBadge, RequestProgress, WizardStepper, SlaIndicator, ApprovalActionBar, ConfirmSheet | flutter | `workflow/*.dart` | Same roles as web; `ApprovalActionBar` is the staff sticky bar | promoted | `StatusBadge(status: XfamStatus.kycPending, label: l10n.kycPending)` | ✓ | ✓ |

## Feedback

| Component | Platform | Path | Purpose | Status | Example | RTL | Dark |
|---|---|---|---|---|---|---|---|
| Toast | web | `ui/sonner.tsx` | Results of user actions | promoted | `toast.success(…)` | ✓ | ✓ |
| Alert, Skeleton, Spinner, Empty | web | `ui/` | Inline alerts and loading | promoted | shadcn API | ✓ | ✓ |
| EmptyState, ErrorState (retry) | web | `feedback/empty-state.tsx`, `feedback/error-state.tsx` | Designed empty/error screens | promoted | `<ErrorState onRetry={refetch} />` | ✓ | ✓ |
| OfflineBanner + useOnlineStatus | web | `feedback/offline-banner.tsx` | System-wide offline notice | promoted | `<OfflineBanner />` | ✓ | ✓ |
| NotificationCenter | web | `feedback/notification-center/` | Read/unread, grouped by day, actions slot, mark-all-read | promoted | `<NotificationCenter items={n} onMarkAllRead={m} />` | ✓ | ✓ |
| EmptyState, ErrorState, OfflineBanner, SkeletonBox/SkeletonList, showXfamSnackBar | flutter | `feedback/*.dart` | Same roles; skeleton respects `disableAnimations` | promoted | `ErrorState(title: …, onRetry: retry)` | ✓ | ✓ |

## Overlay

| Component | Platform | Path | Status | Notes |
|---|---|---|---|---|
| Dialog, AlertDialog, Sheet, Drawer, Popover, Tooltip, DropdownMenu | web | `ui/` | promoted | Sheet `side="end"` for record detail |
| showXfamBottomSheet | flutter | `overlays/xfam_bottom_sheet.dart` | promoted | Drag handle, safe area, keyboard inset, radius 20 |
| Dialog wrapper | flutter | — | not built | Material `showDialog` + theme is enough |

## Dashboard

| Component | Platform | Path | Purpose | Status | Example |
|---|---|---|---|---|---|
| KpiCard | web | `data-display/kpi-card.tsx` | Value + delta + trend icon + comparison period | promoted | `<KpiCard label="Volume" value={…} delta={0.042} comparisonLabel="vs last week" />` |
| Charts | web | `ui/chart.tsx` (Recharts 3) | Rate history, volumes | promoted | see `charts/README.md` |
| Filter bar | web | DataTable toolbar; `sources/web/data-table-filters` for advanced use | Filtering | promoted (basic) / source |
| Analytics depth (bar list, tracker, donut) | web | `sources/dashboards/tremor` (Apache-2.0, needs porting to Recharts 3) | — | source |

## Editor (price-board template editor, website builder)

| Item | Platform | Path | Status | Notes |
|---|---|---|---|---|
| Evaluation and recommendation | web | `editor/README.md` | promoted (doc) | dnd-kit vs React Flow vs react-grid-layout, with kit source paths |
| useHistory (undo/redo reducer) | web | `editor/use-history.ts` | promoted | Tested; library-agnostic |
| Canvas, layers, property panel, guides | web | `sources/web/workflowbuilder` (React Flow, Apache-2.0), `sources/dashboards/openterminal` (react-grid-layout), `sources/web/dnd-kanban` | source | Build in XFAM first, promote once a second product needs it |

## 3D and motion

Lazy three.js behind an IntersectionObserver gate. A poster shows until the first frame, under reduced motion
and without WebGL. Decision: `docs/decisions/0002-3d-and-motion-runtime.md`.

| Component | Platform | Path | Purpose | Status | Example | RTL | Dark |
|---|---|---|---|---|---|---|---|
| ModelViewer | web | `3d/model-viewer.tsx` | GLB + HDRI viewer, optional orbit and auto-rotate | promoted | `<ModelViewer src poster alt controls />` | ✓ | ✓ (transparent canvas) |
| ProductTurntable | web | `3d/product-turntable.tsx` | Slow turn on a contact shadow | promoted | `<ProductTurntable src poster alt />` | ✓ | ✓ |
| FloatingObjects | web | `3d/floating-objects.tsx` | Hero with bobbing models + pointer parallax | promoted | `<FloatingObjects objects={[…]} poster alt />` | ✓ | ✓ |
| IsoScene + ISO_LAYOUTS | web | `3d/iso-scene.tsx`, `3d/iso-layouts.ts` | Isometric domain scenes (logistics yard, hotel lobby, retail store) | promoted | `<IsoScene {...ISO_LAYOUTS["hotel-lobby"]} poster alt />` | ✓ | ✓ |
| HdriStage, KitModel, Orbit, IsoFit | web | `3d/*.tsx` | Building blocks for custom `<Canvas>` scenes | promoted | `<HdriStage environment="dusk" />` | — | — |
| Icon3D | web | `3d/icon-3d.tsx` | Pre-rendered 3D icon, AVIF/WebP, CSS pointer tilt | promoted | `<Icon3D name="icons-3d/3dicons/rocket-color" />` | ✓ | ✓ |
| LottiePlayer | web | `3d/lottie-player.tsx` | Kit-original Lottie, light renderer, static frame under reduced motion | promoted | `<LottiePlayer src="/anim/ok.json" label="Saved" />` | ✓ | ✓ |
| Icon3D, HeroArtwork, AnimatedIllustration | flutter | `visual/*.dart` | Pre-rendered 3D (no runtime): tilt icon, floating hero, frame-sequence turntable | promoted | `AnimatedIllustration(frames: frames)` | ✓ | ✓ |

## Mobile-only foundations (Flutter)

| Item | Path | Purpose |
|---|---|---|
| `buildXfamTheme` | `theme/xfam_theme.dart` | M3 ThemeData from `XfamColors`, script-aware type (Inter / Vazirmatn / Plex), 48dp controls, radius tokens, `tabularFigures` |
| `XfamBrand.fromSeed` | `theme/xfam_brand.dart` | Tenant brand derivation with WCAG-checked foreground (tested) |
| `lucideIcon` / `XfamIcon` | `icons/xfam_icons.dart` | Explicit name → IconData map; directional icons mirror in RTL |
| Tokens | `tokens/xfam_tokens.dart` | Generated; don't edit |
| Camera capture, document preview | — | App-side: `camera` 0.12.1, `image_picker` 1.2.3, `pdfx` 2.11.0, `photo_view` 0.15.0 (see `mobile-ui.md`) |
