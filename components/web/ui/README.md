# web/ui

shadcn/ui **Base UI** primitives (button, form controls, overlays, navigation, data
display, sidebar, chart, …), adapted to the kit's design tokens and RTL. This is the
foundation layer other `components/web/*` templates build on.

## Upstream

- Source: `sources/web/shadcn-ui` → `shadcn-ui/ui` (GitHub, canonical, not a fork).
- Revision: `98a1fe67b439324ddc857f47fbdce056600a4329` (main, committed 2026-09-21).
- Primitive layer copied: `apps/v4/registry/bases/base/ui/*.tsx` (Base UI-backed).
  Where the `base/` file only wired Base UI primitives to opaque `cn-*` classes that
  resolve through a per-style CSS file we don't ship (`bases/base` renders via 8 named
  style tokens — vega/nova/maia/…), the visual styling was rebuilt as plain Tailwind
  utility classes against our tokens, using `apps/v4/registry/new-york-v4/ui/*.tsx`
  (the classic, self-contained shadcn styling) as the reference for the original
  intended look. `drawer.tsx` keeps the classic `vaul`-backed implementation (from
  `new-york-v4`) instead of Base UI's own Drawer primitive — Base UI's Drawer is a
  heavier swipe/snap-point implementation not needed for a simple bottom/side drawer,
  and `vaul` is an explicitly sanctioned dependency for this exact case.
- License: MIT. Notice kept verbatim in `LICENSE-shadcn.txt`; every adapted file has a
  `// Adapted from shadcn/ui (MIT) <upstream-path>@<revision>` header line.

## Copy map

Copy this kit's `components/web/ui/` into a project and re-home files exactly like
shadcn's own CLI would:

| Kit path | Project path |
|---|---|
| `components/web/ui/*.tsx` | `src/components/ui/*.tsx` |
| `components/web/ui/lib/utils.ts` | `src/lib/utils.ts` |
| `components/web/ui/hooks/use-mobile.ts` | `src/hooks/use-mobile.ts` |
| `components/web/ui/LICENSE-shadcn.txt` | keep alongside `src/components/ui/` |

Imports inside these files already use `@/components/ui/*`, `@/lib/utils`, and
`@/hooks/use-mobile` — set up that `@/*` → `./src/*` alias in the project's
`tsconfig.json` and bundler config (see `tokens/dist/xfam.tailwind.css` for the
Tailwind v4 bridge and import order).

Also import the tokens in the project's global stylesheet, in this order:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "<path-to>/tokens/dist/xfam.css";
@import "<path-to>/tokens/dist/xfam.tailwind.css";
```

## Dependencies (validated)

Installed and built against in the scratch Vite + React 19 + TS-strict + Tailwind v4
project used to validate this promotion (`npm view <pkg> license` run against the
npm registry on 2026-09-28):

| Package | Version validated | License | Why |
|---|---|---|---|
| `@base-ui/react` | 1.8.0 | MIT | Headless primitives (dialog, menu, select, combobox, tooltip, switch, checkbox, radio, tabs, popover, scroll-area, avatar, progress, toggle, toggle-group, separator, accordion-less item/badge render). |
| `class-variance-authority` | 0.7.1 | Apache-2.0 | Variant classnames (button/badge/toggle/tabs/item/field). |
| `clsx` | 2.1.1 | MIT | `cn()` helper. |
| `tailwind-merge` | 3.7.0 | MIT | `cn()` helper — de-dupes conflicting Tailwind classes. |
| `lucide-react` | 1.48.0 | ISC | Icon set used throughout (matches upstream). |
| `cmdk` | 1.1.1 | MIT | `command.tsx` (command palette / `⌘K`). |
| `sonner` | 2.0.8 | MIT | `sonner.tsx` toaster. |
| `next-themes` | 0.4.6 | MIT | Theme (light/dark) source for `sonner.tsx`'s `useTheme()`. |
| `react-day-picker` | 10.0.1 | MIT | `calendar.tsx`. Pulls in `date-fns` 4.4.0 (MIT) itself — not a direct dependency here. |
| `input-otp` | 1.5.0 | MIT | `input-otp.tsx`. |
| `vaul` | 1.1.2 | MIT | `drawer.tsx` (see note above on why Base UI's Drawer wasn't used). |
| `recharts` | 3.10.1 | MIT | `chart.tsx`. |
| `tailwindcss` + `@tailwindcss/vite` | 4.3.3 | MIT | Tailwind v4 engine + Vite plugin (project-level, not shipped from the kit). |
| `tw-animate-css` | 1.4.0 | MIT | `animate-in`/`fade-in`/`zoom-in`/`slide-in-from-*` utilities used by every overlay (`dialog`, `sheet`, `popover`, `dropdown-menu`, `select`, `combobox`, `tooltip`, `alert-dialog`) — upstream's own `app/globals.css` imports it; without it those classes are inert (no animation, not a build error). |

No other runtime dependency was added. `react` / `react-dom` 19 and `typescript`
(strict) are assumed to already be in the consuming project.

## RTL

- Every physical-direction Tailwind class (`ml-`/`mr-`, `pl-`/`pr-`, `left-`/`right-`,
  `text-left`/`text-right`, `rounded-l-`/`rounded-r-`, `border-l`/`border-r`) was
  replaced with its logical equivalent (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`,
  `text-start`/`text-end`, `rounded-s-`/`rounded-e-`, `border-s`/`border-e`), so the
  browser flips it automatically under `dir="rtl"`.
- Directional icons (chevrons, the sidebar panel-toggle icon) get `rtl:rotate-180` or
  `rtl:-scale-x-100`. Avatar group overlap (`-space-x-2`) gets `rtl:space-x-reverse`.
- `sheet.tsx`'s `side` prop accepts logical `"start" | "end"` in addition to physical
  `"left" | "right" | "top" | "bottom"`; the slide-in/out animation direction is
  resolved per-direction with paired `ltr:`/`rtl:` variants. `drawer.tsx`'s `direction`
  prop does the same, but `vaul` needs the *physical* direction at the JS level (its
  drag/snap math isn't CSS-driven), so a small `useTextDirection()` hook reads
  `document.documentElement.dir` on mount and resolves `"start"/"end"` to
  `"left"/"right"` before handing it to `vaul`.
- `sidebar.tsx`'s `side` prop is the same `"left" | "right" | "start" | "end"`; the
  desktop gap/rail/container positioning uses `start-`/`end-`/`border-s`/`border-e`
  for the logical values and keeps the original physical classes for `"left"/"right"`.
- `input-otp.tsx` is pinned to `dir="ltr"` — digit sequences read left-to-right even in
  RTL contexts, the same rule `xfam.css` already applies to `[data-identifier]`
  (IBAN/card/reference numbers).
- `calendar.tsx` keeps upstream's own RTL handling verbatim (`rtl:**:[.rdp-button_next>svg]:rotate-180` etc. — `react-day-picker` already flips week/month layout itself under `dir="rtl"`).

## Token mapping

- Radius: `rounded-sm` (8px) on inputs/buttons/badges/checkboxes/switches/menu items;
  `rounded-md` (12px) on cards/popovers/dialogs/dropdown/select/tooltip/command/chart
  tooltip; `rounded-lg` (20px) on sheet/drawer. `rounded-full` unchanged (avatars,
  switch track, progress track).
- Type: `text-xs` → `text-caption` (13px), `text-sm` → `text-body` (15px),
  `text-base` → `text-body-lg` (17px), `text-lg`/`text-xl` → `text-title` (20px),
  `text-2xl` → `text-title-lg` (24px).
- Control height: default control is `h-10` (40px, `--xf-size-control-md`), `sm` is
  `h-8` (32px, `--xf-size-control-sm`), `lg` is `h-12` (48px, `--xf-size-control-lg`).
  Icon-only buttons follow the same scale. `size="default"`/`size="sm"` icon buttons
  add `pointer-coarse:min-h-11 pointer-coarse:min-w-11` (44px) for touch.
- Color: every `bg-primary`/`text-muted-foreground`/`border-input`/etc. class resolves
  through `tokens/dist/xfam.css`'s shadcn-name aliases — no renaming needed. `badge.tsx`
  uses the semantic variant set required by spec (`neutral`, `info`, `success`,
  `warning`, `danger`, `brand`, `outline`) mapped to `*-subtle`/`*-subtle-fg`/`*-border`
  tokens instead of upstream's `default`/`secondary`/`destructive`/`outline`/`ghost`/`link`.
  `button.tsx` keeps the spec's required set (`default`, `secondary`, `outline`,
  `ghost`, `destructive`, `link`) plus a `loading` prop (spinner, `aria-busy`, disables).
- Focus ring: unchanged (`ring-ring`, already token-aliased); ring width stays the
  upstream `ring-[3px]` (not tokenized — a color, not a spacing/radius value).

## Base UI notes

- Where a component wraps a Base UI primitive, the public API stays close to classic
  shadcn (`asChild` on `Button`, `Badge`; `render` prop everywhere else, matching Base
  UI's actual polymorphism mechanism — Base UI has no `Slot`/`asChild` equivalent on
  most primitives, only a `render` prop that takes a `React.ReactElement`). `Button`
  bridges `asChild` to `render` internally so `<Button asChild><a href="/x">Go</a></Button>`
  still works; other trigger-style components (`DialogTrigger`, `PopoverTrigger`,
  `DropdownMenuTrigger`, `TooltipTrigger`, `SheetTrigger`, …) use Base UI's own `render`
  prop directly: `<DialogTrigger render={<Button variant="outline">Open</Button>} />`.
- Base UI emits bare boolean data attributes (`data-checked`, `data-unchecked`,
  `data-disabled`, `data-open`, `data-closed`, `data-horizontal`, `data-vertical`,
  `data-popup-open`, …) rather than Radix's `data-state="checked"` style — selectors
  were written against those (verified against upstream's own per-style CSS,
  `registry/styles/style-vega.css`, which is the only place those attribute names are
  documented in the extracted source).

## Skipped

None — all 42 requested primitives exist upstream in `bases/base/ui/` and were
promoted: button, badge, input, textarea, label, field, input-group, input-otp,
select, combobox, checkbox, radio-group, switch, dialog, alert-dialog, sheet, drawer,
popover, dropdown-menu, tooltip, tabs, command, calendar, skeleton, spinner, empty,
alert, sonner, pagination, breadcrumb, card, table, separator, scroll-area, avatar,
progress, toggle, toggle-group, sidebar, chart, kbd, item.

## Validation

Scratch Vite + React 19 + TypeScript-strict + Tailwind v4 project (not part of this
promotion) with all 42 primitives copied in under `src/components/ui/`, a demo page
rendered with `dir="rtl" lang="fa"` and a dark-mode toggle, and both:

```
npx tsc -b        # 0 errors
npx vite build    # ✓ built, 0 errors (one benign >500kB chunk-size advisory)
```

passing clean.

## Open item for token maintainers

`sidebar.tsx` upstream styles against its own `--sidebar` / `--sidebar-border` /
`--sidebar-accent` / `--sidebar-ring` palette (distinct from the main surface, for
visual separation between a sidebar panel and page content). `tokens/dist/xfam.css`
has no equivalent set, so this adaptation reuses `--surface`/`--border`/`--accent`/
`--ring` instead — works, but a dedicated sidebar palette (or reusing `--surface-sunken`)
would read as a more deliberate panel if we want that separation later. Not edited
here per instructions — flagging only.
