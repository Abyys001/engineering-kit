# Mobile UI conventions (Flutter · Material 3)

Scope: XFAM customer app and staff app. Both use the kit package `components/flutter` (`kit_ui`) and
generated tokens `components/flutter/lib/src/tokens/xfam_tokens.dart`. Widgets are state-agnostic. Apps
wire them with Riverpod, go_router, and Dio. Don't copy UI between the two apps; promote shared widgets into `kit_ui`.

## Stack (verified on the pub mirror 2026-09-28; pub.dev itself is geo-blocked here — `PUB_HOSTED_URL=https://pub.flutter-io.cn`)

| Concern | Package | Latest | Licence | Publisher |
|---|---|---|---|---|
| State | `flutter_riverpod` | 3.4.3 | MIT | dash-overflow.net |
| Routing / deep links | `go_router` | 18.0.2 | BSD-3-Clause | flutter.dev |
| HTTP | `dio` | 5.11.1 | MIT | flutter.cn |
| Models | `freezed` | 4.0.2 | MIT | dash-overflow.net |
| i18n / numbers | `intl` (+ `flutter_localizations`) | 0.20.3 | BSD-3-Clause | dart.dev |
| Jalali dates | `shamsi_date`, `persian_datetime_picker` | 1.1.1, 3.2.0 | BSD-3-Clause | — |
| SVG (flags) | `flutter_svg` | 2.3.0 | MIT | flutter.dev |
| Icons | `lucide_icons_flutter` (`lucide_icons` 0.257.0 is stale since 2023 — don't use) | 3.1.20 | MIT | vqhapp.name.vn |
| Icons (gaps) | `phosphor_flutter` (only if a Phosphor glyph is used) | 2.1.0 | MIT | phosphoricons.com |
| OTP | `pinput` (or kit native field — see component catalog) | 6.0.2 | MIT | tornike.dev |
| Skeletons | `skeletonizer` (optional) | 3.0.0 | MIT | codeness.ly |
| Capture | `image_picker`, `file_picker`, `camera` | 1.2.3, 13.1.0, 0.12.1 | Apache-2.0/BSD-3, MIT, BSD-3 | flutter.dev, victorcarreras.dev, flutter.dev |
| Document preview | `pdfx`, `photo_view` | 2.11.0, 0.15.0 | MIT | serge.software, blue-fire.xyz |
| Connectivity | `connectivity_plus` | 7.3.1 | BSD-3-Clause | fluttercommunity.dev |
| Secure storage / biometrics | `flutter_secure_storage`, `local_auth` | 11.2.0, 3.0.2 | BSD-3-Clause | steenbakker.dev, flutter.dev |
| Motion (optional) | `lottie` | 3.6.1 | MIT | xaha.dev |

Alternative icon families per product: [`icon-families.md`](icon-families.md).

Fonts are bundled `.ttf` from `fonts/`. Never `google_fonts` or runtime download.

## Layout

- **Navigation**: compact width (< 600) uses a bottom `NavigationBar` with ≤ 5 destinations. Medium and expanded
  (≥ 600 / ≥ 840) use `NavigationRail`. Implement it with go_router `StatefulShellRoute.indexedStack` so each tab
  keeps its stack. Flows (exchange wizard, KYC) are full-screen routes above the shell. Modal
  routes are for pickers and confirmations. Deep links go to the request detail (`/requests/:id`) and the KYC step.
- **Customer app tabs**: Rates · Exchange · Requests · Profile. **Staff app**: Queue · Customers ·
  Notifications · Me. Staff actions live in a sticky bottom action bar on detail screens.
- **Spacing**: 16 screen gutter, 12–16 between cards, 24 between sections. Cards use radius 12. Bottom sheets
  use radius 20 on the top corners, with a drag handle and `useSafeArea: true`.
- **Touch targets** ≥ 48 dp. Primary buttons are full width at the bottom of flow screens, above the keyboard.
- **Safe areas**: `SafeArea` on scaffolds, bottom inset on sticky bars, and `MediaQuery.viewInsets` padding
  in sheets with inputs.

## Behaviour

- **Keyboard**: numeric keyboard (`TextInputType.numberWithOptions(decimal: true)`) for amounts, with the
  field scrolled into view. `textInputAction` chains through form fields. Tapping outside dismisses. OTP autofill:
  `AutofillHints.oneTimeCode`.
- **Loading**: skeletons that match the final layout for lists and cards. Spinners only in buttons and pull-to-
  refresh. Keep the previous data on screen during refetch.
- **Errors**: inline under fields. `ErrorState` with retry for failed screens. A snackbar for failed actions
  with "Retry". Never a raw exception message.
- **Offline**: a persistent `OfflineBanner`. Keep cached rates with a "last updated" time and a stale styling.
  Disable submit actions that need the network, and say why.
- **Motion**: M3 durations from `XfamDuration` and `XfamEasing`. Respect
  `MediaQuery.disableAnimations`. No decorative loops.
- **Platform differences**: Material 3 on both platforms for consistency. Adaptive only where users expect
  it: back-swipe on iOS (default with go_router), `showAdaptiveDialog` for OS-level confirmations, and
  Cupertino date wheels are *not* used (the Jalali picker gives one design).

## Dark mode, RTL, accessibility

- `ThemeMode.system` by default. `XfamColors.light/dark` via `ThemeExtension`. The tenant brand goes through
  `withBrand` / `XfamBrand.fromSeed`.
- RTL: see `rtl.md`. Use `EdgeInsetsDirectional` everywhere. Amounts and identifiers are LTR islands.
- Text scaling works up to 200% without clipping on core screens. Amounts may wrap below their
  label, but never truncate.
- `Semantics` labels on icon-only buttons, status badges ("Status: awaiting payment"), and amounts.
- Screens that show IBANs, card numbers, and KYC documents are flagged secure (the app's call:
  `FLAG_SECURE`/screenshot prevention), and identifiers are masked by default.
