# tokens

Design tokens in [DTCG](https://www.designtokens.org/) format, and a zero-dependency generator
that turns them into web and Flutter code with the same names.

| File | What |
|---|---|
| `xfam-tokens.json` | Source of truth for XFAM: type scale, 4pt spacing, radius, sizes, motion, light/dark semantic colours, tenant brand group, status mapping |
| `build.mjs` | `node tokens/build.mjs [--report]` validates and regenerates everything below |
| `dist/xfam.css` | CSS variables: `:root` (light), `.dark` / `[data-theme=dark]`, `:lang(fa|ar)` typography, shadcn/ui aliases (`--background`, `--primary`, …) |
| `dist/xfam.tailwind.css` | Tailwind v4 `@theme inline` bridge → `bg-surface`, `text-fg-muted`, `bg-success-subtle`, `rounded-md`, `text-body`, `font-mono`… |
| `../components/web/lib/xfam-status.ts` | Generated `requestStatuses` + `RequestStatus` / `StatusTone` / `StatusPhase` types |
| `../components/flutter/lib/src/tokens/xfam_tokens.dart` | Generated `XfamColors` ThemeExtension, `XfamSpace`, `XfamRadius`, `XfamFontSize`, `XfamStatus` enum… |

The build fails if any of these hold: an unresolved `{reference}`, light and dark keys that differ, a status icon missing
from `assets/icons/lucide/`, or any of 54 text/background pairs below WCAG AA (4.5:1 text, 3:1
UI; 7:1 for body text on backgrounds). Never hand-edit generated files.

## Naming (web ↔ Flutter)

| Token path | CSS | Tailwind | Dart |
|---|---|---|---|
| `theme.light.surface-raised` | `--surface-raised` | `bg-surface-raised` | `XfamColors.surfaceRaised` |
| `theme.*.success-subtle-fg` | `--success-subtle-fg` | `text-success-subtle-fg` | `.successSubtleFg` |
| `space.4` | `--xf-space-4` | `p-4` (Tailwind's default 4px step) | `XfamSpace.s4` |
| `radius.md` | `--xf-radius-md` | `rounded-md` | `XfamRadius.md` |
| `font-size.body` | `--xf-text-body` | `text-body` | `XfamFontSize.body` |
| `status.kyc_pending` | — | — | `XfamStatus.kycPending` (`wire: 'kyc_pending'`) |

Static tokens carry the `--xf-` prefix so they never collide with Tailwind v4's own theme namespaces.

## Rules

- **Tenant branding** changes only the `brand*` group (plus `ring`). Success, warning, danger, info, status,
  and market colours are fixed, so a tenant can never make "rejected" look like "approved". Web: set
  `--brand` and related variables on the tenant root. Flutter: `XfamColors.light.withBrand(...)` or `XfamBrand.fromSeed` in
  `components/flutter`. Pick the brand foreground by contrast (≥ 4.5:1), never by hue.
- **Status** colours come from `tone` (neutral, info, warning, success, danger). The icon is always shown
  with the label, so meaning is never carried by colour alone. Labels are i18n keys `status.<key>`.
- `market-up` and `market-down` are separate from success and danger, so a market that reads red as "up" can
  flip them.
- Per UI policy §10 these are **XFAM's** tokens. Another product copies the file, renames it, and
  changes the palette. It doesn't import XFAM's.

## Panel presets

`themes/*.json` are partial token trees for panel types (admin console, ops dense, customer portal, mobile
consumer, marketing, kiosk/POS, price board). `node tokens/build-themes.mjs` merges each over
`xfam-tokens.json`, runs the same AA contrast checks plus a font-availability check, and writes:

- `dist/themes/<id>.css`: `[data-preset]`-scoped variables
- `dist/themes/all.css`: all presets, for the showcase
- `dist/themes/presets.json`: a summary for tools and docs
- `components/flutter/lib/src/tokens/xfam_presets.dart`: `XfamPresets.*`

Shared helpers live in `lib.mjs`. Usage: `docs/design-system/presets.md`.

