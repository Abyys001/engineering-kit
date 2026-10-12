# Design system (XFAM)

This is the shared design library for XFAM's web apps (customer, staff console, owner console, tenant website
builder) and its two Flutter apps (customer, staff). The engineering is the same across all of them. Per
UI policy §1, each surface still composes its own screens.

| Doc | What |
|---|---|
| [`typography.md`](typography.md) | Families, scale, numbers, identifiers |
| [`rtl.md`](rtl.md) | Persian/Arabic rules and testing |
| [`web-ui.md`](web-ui.md) | Next.js + shadcn/Base UI + Tailwind conventions, stack versions |
| [`mobile-ui.md`](mobile-ui.md) | Flutter + Material 3 conventions, stack versions |
| [`component-catalog.md`](component-catalog.md) | Every reusable component: path, status, RTL/dark support |
| [`asset-catalog.md`](asset-catalog.md) | Every asset and package with version, source, licence, path |
| [`licensing.md`](licensing.md) | Approved / rejected / needs-review decisions |
| [`acquisition-report.md`](acquisition-report.md) | What this acquisition reused, downloaded, skipped, rejected |

Tokens live in [`tokens/`](../../tokens/README.md). Generated outputs go to `tokens/dist/` (CSS),
`components/web/lib/xfam-status.ts`, and `components/flutter/lib/src/tokens/xfam_tokens.dart`.

## Principles

1. **Calm and financial.** Neutral slate surfaces, one tenant accent, fixed semantic colours, dense but
   readable data, and motion only when it explains a change. No gradients, glass, glow, or illustration-heavy
   screens (UI policy §7).
2. **Numbers first.** Tabular figures, locale digits, LTR-isolated amounts and identifiers, and minor units
   per currency.
3. **Status is never colour alone.** Every status shows an icon and a label from one mapping (`tokens` → `status`).
4. **Tenant branding can't change meaning.** Only `brand*` is configurable.
5. **RTL, dark mode, and AA contrast are acceptance criteria**, not polish.
6. **Web and Flutter share names** (`surface-raised` ↔ `surfaceRaised`, `kyc_pending` ↔ `XfamStatus.kycPending`).

## Icon roles (Lucide names; the same names work in `lucide-react` and `lucide_icons_flutter`)

| Role | Icon | Role | Icon |
|---|---|---|---|
| Exchange / swap pair | `arrow-left-right` (don't mirror) | Rates / market | `chart-candlestick`, `trending-up`/`-down` |
| Send money / transfer out | `arrow-up-right` (mirror) | Receive | `arrow-down-right` (mirror) |
| Cash | `banknote` | Bank / branch | `landmark` |
| Card payment | `credit-card` | Wallet / balance | `wallet` |
| Fees | `percent`, `receipt-text` | Calculator | `calculator` |
| KYC identity | `id-card`, `scan-face` | Verified | `badge-check`, `shield-check` |
| Documents | `file-text`, `file-up`, `file-check`, `file-x` | Upload | `upload` |
| Review queue | `list-checks`, `inbox` | Assign | `user-cog` |
| Approve / reject | `check`, `octagon-x` | Needs info | `circle-help` |
| SLA / time | `clock`, `clock-alert`, `hourglass`, `timer` | Audit / history | `history`, `activity` |
| Notifications | `bell`, `bell-ring` | Offline | `wifi-off`, `cloud-off` |
| Cash deposit / withdrawal (Phosphor) | `ph-hand-deposit`, `ph-hand-withdraw` | Void receipt (Phosphor) | `ph-receipt-x` |

Currency glyph icons (`euro`, `pound-sterling`…) are for decoration only. The currency itself is always shown as
the ISO code + flag. No icon exists for rial or toman; show the code or localized name as text.
