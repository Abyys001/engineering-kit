# assets

Reusable, legally-clean visual assets for building product UI fast: icons, illustrations,
decorative backgrounds/patterns, small CSS/SVG animations, and third-party brand logos.
Same reuse rule as the rest of the kit: copy what's needed into the project and adapt it
there — don't import this folder as a live dependency.

## Layout

| Path | What's in it |
|---|---|
| `icons/<category>/` | Outline icons by use-case (`industries`, `services`, `technology`, `business`, `ai`, `cloud`, `security`, `ecommerce`, `mobile`, `analytics`, `automation`), from Tabler (`tabler-*`) and Phosphor (`ph-*`). `icons/nexora/` is a separate original brand icon set — see its own notice, not covered by this README. |
| `icons/lucide/` | 151 Lucide icons (ISC, `lucide-static` 1.48.0) curated for financial/exchange UI; file name = Lucide name. Primary icon family for XFAM. `icons/finance/` holds the Phosphor icons Lucide lacks (`ph-hand-deposit`, `ph-hand-withdraw`, `ph-receipt-x`). |
| `flags/circle-flags/` | 41 circular country/region flags (MIT, `circle-flags` 2.8.3) + `currencies.json` (ISO 4217 → flag, display minor units). |
| `illustrations/<category>/` | Original SVG illustrations (`services`, `industries`, `ai`, `cloud`, `business`) — mockups, network/server/pipeline scenes. `currentColor` + `var(--accent, #6366f1)`. |
| `decorative/patterns/` | 8 original tileable SVG patterns (dot grid, pixel grid, circuit traces, scanlines, hex grid, isometric grid, topo lines, binary noise). `currentColor`, drop in as a repeating `background-image`. |
| `decorative/gradients/` | 6 original mesh-gradient SVG backgrounds + `gradients.css` (CSS-custom-property-driven radial/conic utilities). |
| `decorative/shapes/` | 12 original abstract geometric SVGs (rings, orbit arcs, isometric cubes, pixel blobs, code brackets, corner frames). |
| `decorative/backgrounds/` | 4 original larger SVG backgrounds (CRT scanline field, wireframe globe, network constellation, circuit board). |
| `animations/{icons,cards,backgrounds,interactions}/` | Original CSS/SVG animation snippets (pulse ring, spinner, typing caret, shimmer, gradient border sweep, count-up, focus pulse, button press). No Lottie files — see `animations/README.md` and the selection process in `animations/lottie/README.md`. |
| `logos/{technology,integrations,platforms}/` | Third-party brand logos from Simple Icons (`si-*`). SVG markup is CC0; the depicted brand marks stay the trademark owners' — see `logos/LICENSES.md`. |

## Using an asset

1. Copy the file into the project (e.g. `src/assets/icons/...`), don't reference this kit path at runtime.
2. Icons/illustrations/patterns/shapes use `currentColor` (and `var(--accent, #6366f1)` on
   illustrations) — set `color`/`--accent` on a wrapper to theme, no edits to the SVG needed.
3. `decorative/gradients/gradients.css` and the `animations/**/*.css` files are drop-in; each
   has a usage comment at its top.
4. Check `LICENSES.md` in `icons/` and `logos/` before shipping — MIT icons need no
   attribution to ship, but logos carry a trademark note.

## Licence summary

| Source | Category | Licence | Attribution required to ship? | Notes |
|---|---|---|---|---|
| Tabler Icons (`@tabler/icons` 3.48.0) | `icons/*` (`tabler-*`) | MIT | No | Full text in `icons/LICENSES.md` |
| Phosphor Icons (`@phosphor-icons/core` 2.1.1) | `icons/*` (`ph-*`) | MIT | No | Full text in `icons/LICENSES.md` |
| Simple Icons (`simple-icons` 16.33.0) | `logos/*` (`si-*`) | CC0-1.0 (SVG data only) | No (SVG), but brand guidelines apply to the mark itself | `logos/LICENSES.md`; `openai`/`amazonwebservices`/`microsoftazure`/`salesforce`/`slack`/`twilio` were skipped — not present in this package version |
| Lucide (`lucide-static` 1.48.0) | `icons/lucide/*` | ISC | No | `icons/lucide/LICENSE`, `icons/LICENSES.md` |
| Circle Flags (`circle-flags` 2.8.3) | `flags/circle-flags/*` | MIT | No | `flags/circle-flags/LICENSE.md`; flags are not currency endorsements |
| Kit-original | `illustrations/`, `decorative/`, `animations/` (except CSS/SVG frameworks referenced, none vendored) | Same licence as the rest of the kit | — | Authored for this kit, not derived from a third party |

Total footprint: ~1.8 MB (budget was 25 MB).
