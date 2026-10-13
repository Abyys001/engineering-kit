# Web UI conventions (Next.js · shadcn/ui on Base UI · Tailwind v4)

Scope: customer web app, staff console, owner console, tenant website/builder. Tokens:
`tokens/dist/xfam.css` + `xfam.tailwind.css`. Components: `components/web/` (see `component-catalog.md`).

## Stack (versions verified on npm 2026-09-28; pin in the app)

| Concern | Package | Version | Licence |
|---|---|---|---|
| Framework | `next` / `react` | 16.3.6 / 19.3.0 | MIT |
| Primitives | `@base-ui/react` (via shadcn Base UI registry) | 1.8.0 | MIT |
| Styling | `tailwindcss`, `class-variance-authority`, `tailwind-merge`, `clsx` | 4.3.3, 0.7.1, 3.7.0, 2.1.1 | MIT, Apache-2.0, MIT, MIT |
| Server state | `@tanstack/react-query` | 5.104.0 | MIT |
| Tables | `@tanstack/react-table` (+ `@tanstack/react-virtual` for large lists) | 9.2.4 (3.14.13) | MIT |
| Forms / validation | `@tanstack/react-form` + `zod` | 1.33.5 + 4.6.5 | MIT |
| Motion | `motion` | 13.4.4 | MIT |
| Icons | `lucide-react` (primary), `@phosphor-icons/react` (gaps only) | 1.48.0, 2.1.10 | ISC, MIT |
| Toasts / command / dates / OTP | `sonner`, `cmdk`, `react-day-picker` + `date-fns` (+ `date-fns-jalali`), `input-otp` | 2.0.8, 1.1.1, 10.0.1 + 4.4.0 (4.4.0-0), 1.5.0 | MIT |
| Charts | `recharts` (through shadcn `chart`) | 3.10.1 | MIT |
| URL state / theme / i18n | `nuqs`, `next-themes`, `next-intl` | 2.10.1, 0.4.6, 4.14.7 | MIT |

Other families (Tabler, Phosphor, Hugeicons free, Material Symbols; one per product) and the Remix Icon restriction: [`icon-families.md`](icon-families.md).

No other UI framework. Add a package only when these can't do the job, and record why in `asset-catalog.md`.
`date-fns-jalali` 4.4.0-0 is a pre-release tag, so pin it exactly.

## Surfaces and layout

- **Background** `bg` (slate-50 / slate-950) → **surface** cards and tables → **surface-raised** popovers and
  dialogs → **surface-sunken** table headers, inputs, identifier chips. Light mode separates layers with
  a 1px `border` plus a shadow on raised surfaces only (`shadow-sm` cards on hover, `shadow-md`
  popovers, `shadow-lg` dialogs). Dark mode uses no shadows, only surface steps and borders.
- **Radius**: `rounded-sm` (8) controls, badges, and cells · `rounded-md` (12) cards, popovers, dialogs ·
  `rounded-lg` (20) sheets and large mobile-web cards · `rounded-full` pills, avatars, flags. Don't nest a
  larger radius inside a smaller one.
- **Spacing**: 4pt grid, which is Tailwind's default. Page gutters `px-4` mobile, `px-6` ≥ md, `px-8` ≥ xl. Card padding
  `p-4` (dense) / `p-6`. Vertical rhythm between sections `gap-6`/`gap-8`.
- **Staff console** is desktop-first and dense: collapsible sidebar + command palette (⌘K) + master/detail
  (queue list ↔ request detail in a resizable split or a sheet). **Customer web** is mobile-first: top bar +
  bottom nav under `md`, and a centred single column (max-w-2xl) for flows. **Owner console**: sidebar + tables.
  Don't default to "sidebar + 4 KPI cards + chart + table" (UI policy §3).

## Components

- **Buttons**: one primary (`brand`) action per view. Destructive actions use `destructive` and always a
  confirm dialog; irreversible money actions use the typed-confirmation variant. Heights 32/40/48 (`sm/md/lg`).
  `loading` sets `aria-busy` and keeps the width.
- **Forms**: TanStack Form + zod. The schema is shared with the NestJS API. Labels always sit above the field
  (never placeholder-only). Errors show under the field and in an `aria-live` summary on submit. Amount fields
  use the kit `AmountInput`: decimal strings, never floats. Multi-step flows keep each step's state in
  the form, not the URL, and put the step index in the URL.
- **Tables**: TanStack Table v9 via `components/web/data-display/data-table`. Numeric columns are
  `text-end tabular-nums`. Density: compact 36 (staff queues), default 44, comfortable 56 (customer).
  Sticky header, column visibility, sort, filter chips, saved views, and bulk actions only when selection is
  on. Empty, loading (skeleton rows), and error states are always designed.
- **Dialogs vs sheets**: a dialog for short confirmations. A sheet (`side="end"`) for record detail and editing
  that keeps list context. A full page for multi-step flows (exchange wizard, KYC).
- **Status**: always `StatusBadge` from the generated `@/lib/xfam-status`, with icon + label. Never colour alone.
- **Feedback**: toast (`sonner`) for results of the user's own actions. Inline `Alert` for state that
  persists. A banner for system-wide state (offline, maintenance, KYC required). The notification centre
  holds async events from others.
- **Motion**: `duration-fast` 120 ms (hover, press), `base` 200 ms (popover, tabs), `slow` 320 ms (sheet,
  dialog), with `ease-standard` and `decelerate` for entering elements. Animate opacity and transform only.
  Rates flash `market-up`/`market-down` for ≤ 600 ms on change, never looping. `prefers-reduced-motion`
  zeroes the durations (built into the tokens).

## Dark mode

`next-themes` with `attribute="class"`, default `system`. Every colour comes from a role token. There is no
`dark:` colour override in components except for images and illustrations. Check charts in both modes.

## Accessibility (WCAG 2.2 AA)

- Contrast is enforced by `tokens/build.mjs`. A tenant brand must pass 4.5:1 with its `brand-fg`.
- Visible focus: `ring-2 ring-ring ring-offset-2 ring-offset-bg` on every interactive element.
- Targets ≥ 24×24 px (2.5.8); ≥ 44 px on touch layouts.
- Live regions: rate updates are `aria-live="polite"` and throttled (at most one announcement per 10 s).
  Toasts are polite and errors assertive.
- Keyboard: every table row action is reachable, the command palette covers staff actions, and dialogs trap and
  return focus (Base UI does this).
- Amounts get an `aria-label` with the full spoken form when the visual uses abbreviations or
  separators that screen readers mangle.
