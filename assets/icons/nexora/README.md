# Nexora Labs — brand icon family

Original animated line-icon set for Nexora Labs (premium UK software/AI agency).
Dark-ink + phosphor-lime, retro CRT/terminal flavour, executed as clean
geometric line art — not clip-art.

42 icons: 16 services + 26 industries. Source of truth for the whole kit; the
Next.js site consumes these via a generated TSX file (never hand-copy the
markup elsewhere).

## Grid rules

- `viewBox="0 0 48 48"`, drawn on a 2px-unit grid (all key coordinates are
  even integers).
- `stroke-width="2"`, `stroke-linecap="round"`, `stroke-linejoin="round"`,
  `fill="none" stroke="currentColor"` on the root `<svg>`.
- Rects use `rx="3"`.
- Exactly one accent detail per icon — a small "pixel" node, dot, or filled
  shape — using `fill="var(--icon-accent, currentColor)" stroke="none"`. This
  is the part that glows lime (`--icon-accent: #BFF747`) in the product UI.
- Legible at 24–48px; keep interior detail sparse.

## Animation class vocabulary (`icons.css`)

Fixed class names, applied to `<g>`/`<path>`/`<circle>`/`<rect>` elements
inside the SVGs. A single stylesheet drives every icon — SVGs never carry
inline animation.

| class      | motion                                            | notes |
|------------|----------------------------------------------------|-------|
| `i-pulse`  | opacity/scale pulse                                | used for most accent nodes |
| `i-orbit`  | rotate around center                               | symmetric shapes only (rotation pivot is the element's own bbox center) |
| `i-flow`   | stroke-dasharray dash travelling along the path     | element needs `pathLength="1" stroke-dasharray="1"` |
| `i-scan`   | translateY sweep line                              | e.g. shield/security scan line |
| `i-shift`  | small translate                                    | e.g. swinging hook, lifted card |
| `i-blink`  | cursor-style opacity blink (hard steps)            | e.g. code cursor |
| `i-draw`   | stroke draw-in (dash offset 1→0)                    | element needs `pathLength="1" stroke-dasharray="1"` |

All of these classes set `transform-box: fill-box; transform-origin: center`
via CSS — never set it inline in the SVG.

Motion only runs when an ancestor has `.group` and is `:hover`ed, has
`[data-active]`, or has `.icon-live` (always-on use, e.g. a looping hero
icon). Everything is disabled under `prefers-reduced-motion: reduce`.
Durations are 400–1600ms, eased, subtle — this is a premium brand detail, not
a toy.

## Usage

```html
<link rel="stylesheet" href="icons.css" />
<!-- give the icon its lime accent + motion trigger -->
<span class="group" style="--icon-accent:#BFF747">
  <svg class="..."> <!-- inline SVG source, or the generated React component --> </svg>
</span>
```

In the Nexora Labs Next.js app, icons are consumed as typed React components
generated from these SVG files — see
`build-tsx.mjs` and `apps/web/src/components/icons/brand-icons.tsx`. Do not
hand-edit that generated file; edit the source SVG (or its definition in
`generate-icons.mjs`) and regenerate.

## Files

- `industries/<slug>.svg`, `services/<slug>.svg` — the 35 source icons.
- `generate-icons.mjs` — single source of truth that emits the SVGs above
  (declarative shape definitions per icon). Run `node generate-icons.mjs`
  after editing an icon definition.
- `build-tsx.mjs` — reads these SVGs and emits the Next.js
  `brand-icons.tsx` component file. Run `node build-tsx.mjs` after changing
  any SVG.
- `icons.css` — the animation vocabulary described above.
- `preview.html` — visual QA grid (serve over HTTP, e.g.
  `python3 -m http.server`, then open `preview.html`; hover any icon).

## Licence

Original work, © Nexora Labs. Free to reuse within this engineering kit and
in Nexora Labs projects derived from it.
