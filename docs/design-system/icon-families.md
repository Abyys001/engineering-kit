# Icon families

**One family per product.** Never mix outline styles in one UI. Lucide is the kit default because every kit
component, the status map and `kit_ui` use Lucide names. Pick another family only when the product's design
direction (`docs/design/DESIGN.md`) calls for it. If you do, swap every icon, not just a few.

Versions checked 2026-10-13 (npm registry). Licences re-read at adoption. Flutter package versions: check pub.dev
when adopting.

| Family | Character | Web | Flutter | Licence | Kit copy |
|---|---|---|---|---|---|
| **Lucide** (default) | Neutral 24px outline, 2px stroke | `lucide-react` 1.48.0 | `lucide_icons_flutter` | ISC | `assets/icons/lucide/` (151 SVG) |
| Tabler | Slightly rounder outline, larger set (5k+) | `@tabler/icons-react` 3.49.0 | `flutter_tabler_icons` | MIT | Domain subsets in `assets/icons/<group>/` |
| Phosphor | 6 weights (thin → fill, duotone); friendly | `@phosphor-icons/react` 2.1.10 | `phosphor_flutter` | MIT | Finance gaps in `assets/icons/` |
| Hugeicons (free) | Soft "Stroke Rounded" style, consumer feel | `@hugeicons/react` 1.1.10 + `@hugeicons/core-free-icons` 4.3.5 | `hugeicons` | MIT (free set only) | None. Package dependency only |
| Material Symbols | Variable font: weight, fill, grade, optical size | `material-symbols` 0.48.0 (font) or `@material-symbols/svg-400` 0.48.0 | built-in `Icons` + `material_symbols_icons` | Apache-2.0 | None. Package dependency only |
| Remix Icon | Neutral line + fill pairs | `remixicon` 4.9.1 | — | **Remix Icon License v1.0** (since Jan 2026; npm still says Apache-2.0) | **Never.** Project dependency only. See `assets/LINK-ONLY.md` |

## Rules

- **Hugeicons:** only the free Stroke Rounded set. Never install `@hugeicons-pro/*` (paid). Don't copy Hugeicons
  SVGs into the kit. Projects take the package.
- **Material Symbols:** suits Android-first or Material products and dense ops consoles (the `grade` axis
  compensates on dark themes). Load a subset (`?icon_names=`) or the SVG package, never the full font, on the web.
- **Remix Icon:** allowed inside a product's UI and in UI kits where icons are a minor part. It must never be
  copied into `assets/icons/`, never used as a logo, and never used to build another icon set.
- **Status icons** keep their *meaning* across families. If you switch, remap the 20 status icons in
  `tokens/xfam-tokens.json → status` in the project's copy of the tokens, and keep icon + label (never colour
  alone).
- **3D icons** (`assets/icons-3d/`) are accents for empty states, onboarding and success. They are never used
  inline in buttons or tables, where the flat family stays in charge.
