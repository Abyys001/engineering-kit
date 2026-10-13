# Asset catalog

Provenance for every design asset and package the XFAM design library uses. Licence decisions are in
`licensing.md`. "Used by" lists projects that consume the item today or are planned to (XFAM = planned).

## Assets

| Asset | Type | Version | Source | License | Path | Used by |
|---|---|---|---|---|---|---|
| Vazirmatn (variable + 4 statics + woff2) | font | 33.003 | github.com/rastikerdar/vazirmatn release zip | OFL-1.1 | `fonts/vazirmatn/` | XFAM |
| Inter (variable ttf + 4 statics) | font | 4.1 (font 4.001) | github.com/rsms/inter release `Inter-4.1.zip` | OFL-1.1 | `fonts/inter/` | XFAM |
| Inter web subsets (latin, latin-ext variable woff2) | font | `@fontsource-variable/inter` 5.3.0 | npm | OFL-1.1 | `fonts/inter/Inter-Variable-latin*.woff2` | XFAM |
| IBM Plex Sans Arabic (4 weights ttf + woff2) | font | 1.1.0 (font 1.005) | github.com/IBM/plex release `@ibm/plex-sans-arabic@1.1.0` | OFL-1.1 (RFN "Plex") | `fonts/ibm-plex-sans-arabic/` | XFAM |
| JetBrains Mono (variable) | font | 2.211 | existing kit asset | OFL-1.1 | `fonts/jetbrains-mono/` | SoftwareService, XFAM |
| Lucide icons (151 SVG) | icon | 1.48.0 | npm `lucide-static` | ISC | `assets/icons/lucide/` | XFAM |
| Phosphor hand-deposit, hand-withdraw, receipt-x | icon | 2.1.1 | npm `@phosphor-icons/core` (regular) | MIT | `assets/icons/finance/ph-*.svg` | XFAM |
| Phosphor bank, currency-circle-dollar, wallet, credit-card… | icon | 2.1.1 | existing kit asset | MIT | `assets/icons/{business,ecommerce,analytics}/ph-*.svg` | reused as-is |
| Circle Flags (41 SVG) + `currencies.json` | flag | 2.8.3 | npm `circle-flags` | MIT | `assets/flags/circle-flags/` | XFAM |
| XFAM design tokens | tokens | 1.0.0 | kit-original | kit | `tokens/xfam-tokens.json` → `tokens/dist/`, `components/web/lib/xfam-status.ts`, `components/flutter/lib/src/tokens/xfam_tokens.dart` | XFAM |
| CSS/SVG animation snippets | motion | — | existing kit-original | kit | `assets/animations/` | reused (spinner, shimmer, count-up) |
| Lottie animations | motion | — | none downloaded | — | `assets/animations/lottie/README.md` (process only) | — |
| Illustrations | illustration | — | existing kit-original; unDraw rejected | kit | `assets/illustrations/` | reuse for empty states if needed |
| HDRIs (10, 1K committed + 512 AVIF previews; 2K restorable) | hdri | API 2026-10-12 | Poly Haven | CC0-1.0 | `assets/3d/hdri/` | ModelViewer / HdriStage (Phase 2) |
| PBR materials (20; colour + normal + ARM, 1K WebP) | material | 2026-10-12 | Poly Haven + ambientCG | CC0-1.0 | `assets/3d/materials/` | 3D scenes |
| Photoreal props (16 GLB, meshopt + WebP) | 3d model | 2026-10-12 | Poly Haven | CC0-1.0 | `assets/3d/models/photoreal/` | 3D heroes |
| Stylised packs (8 Kenney packs, 525 GLB) | 3d model | 2026-10-12 | Kenney | CC0-1.0 | `assets/3d/models/stylized/kenney/` | IsoScene (Phase 2), domain presets |
| Fluent Emoji 3D (92 × 128/256 AVIF + WebP) | 3d icon | `1ffb34c` | Microsoft | MIT | `assets/icons-3d/fluent-emoji/` | Empty/success states |
| Open Doodles (31 SVG, CSS-variable colours) | illustration | 2026-10-13 | Pablo Stanley | CC0-1.0 | `assets/illustrations/people/doodles/` | Empty states, onboarding |
| Decorative generators (5 kinds, seeded) + 15 samples | generator | kit 2026-10-12 | kit-original | MIT (kit) | `assets/decorative/generators/` | Per-product backgrounds |
| 3dicons (116 × clay/colour, 128/256 AVIF + WebP) | 3d icon | 2026-10-13 | 3dicons.co | CC0-1.0 | `assets/icons-3d/3dicons/` | Icon3D |
| Quaternius packs (6: sushi restaurant 109, animated men 4, animated women 4, simple buildings 10, stylized nature 37) | 3d model | 2026-10-13 | Quaternius | CC0-1.0 | `assets/3d/models/stylized/quaternius/` | IsoScene, heroes |
| KayKit packs (restaurant 150, city builder 53, furniture 53) | 3d model | 1.0 FREE | Kay Lousberg | CC0-1.0 | `assets/3d/models/stylized/kaykit/` | IsoScene, heroes |
| Open Peeps (93) + Humaaans scenes (5) | illustration | 2026-10-13 | Pablo Stanley | CC0-1.0 | `assets/illustrations/people/` | Portals, onboarding |
| Pre-rendered 3D (21 posters, 3 scenes, 3 × 24-frame sequences) | render | kit 2026-10-13 | kit-original (from CC0 models) | MIT (kit) | `assets/3d/renders/` | Posters, Flutter turntables |

Downloaded 2026-09-28. Upstream archives were unpacked in a scratch directory. Only the files listed above were
copied into the kit.

## Packages imported by kit components

Web (`components/web/`; validated together with TS strict + Vite 8 + Tailwind 4.3.3):

| Package manager | Package | Version validated | License | Reason |
|---|---|---|---|---|
| npm | `@base-ui/react` | 1.8.0 | MIT | Headless primitives under shadcn `ui/` |
| npm | `class-variance-authority` | 0.7.1 | Apache-2.0 | Variant API (button, badge…) |
| npm | `clsx`, `tailwind-merge` | 2.1.1, 3.7.0 | MIT | `cn()` |
| npm | `lucide-react` | 1.48.0 | ISC | Icons (same version as the SVG set) |
| npm | `cmdk` | 1.1.1 | MIT | `ui/command` |
| npm | `sonner` + `next-themes` | 2.0.8 + 0.4.6 | MIT | `ui/sonner` toasts (theme-aware) |
| npm | `react-day-picker` (+ `date-fns`) | 10.0.1 (4.4.0) | MIT | `ui/calendar` |
| npm | `input-otp` | 1.5.0 | MIT | `ui/input-otp`, `forms/otp-field` |
| npm | `vaul` | 1.1.2 | MIT | `ui/drawer` (mobile-web bottom drawer) |
| npm | `recharts` | 3.10.1 | MIT | `ui/chart`, `charts/rate-sparkline` |
| npm | `@tanstack/react-table` | ^8.21.3 | MIT | `data-display/data-table` — v8 on purpose: v9.2.4's v8-style API is only under `/legacy` and marked deprecated (see acquisition report) |
| npm | `@tanstack/react-form` + `zod` | 1.33.5 + 4.6.5 | MIT | `forms/use-multi-step-form` pattern (peer) |
| npm | `tw-animate-css` | 1.4.0 | MIT | Enter/exit animation utilities used by overlay classes |
| npm | `three` | 0.186.1 | MIT | `3d/` scenes, loaders (lazy chunk only) |
| npm | `@react-three/fiber` | 9.8.1 | MIT | `3d/` React renderer (needs React `>=19 <19.4`) |
| npm | `lottie-web` | 5.13.0 | MIT | `3d/lottie-player` (light SVG build, lazy) |

Flutter (`components/flutter`, package `kit_ui` 0.1.0; SDK ≥ 3.9, Flutter ≥ 3.35):

| Package manager | Package | Constraint | License | Reason |
|---|---|---|---|---|
| pub | `intl` | ^0.20.0 | BSD-3-Clause | Locale number/currency formatting, digit sets |
| pub | `flutter_svg` | ^2.3.0 | MIT (flutter.dev) | Circle flags |
| pub | `lucide_icons_flutter` | ^3.1.0 (latest 3.1.20) | MIT | Lucide in Flutter (community fork, actively published). `lucide_icons` 0.257.0 is stale |
| pub (dev) | `flutter_lints` | ^6.0.0 | BSD-3-Clause | Lints |

Evaluated and not added to the kit: `pinput` 6.0.2, `skeletonizer` 3.0.0 (native versions are enough),
`phosphor_flutter` 2.1.0 (no Phosphor glyph used yet), `react-dropzone` 20.1.2 (native DnD is enough),
`nuqs` 2.10.1 (the table takes a URL-state adapter; apps may plug in nuqs), `react-phone-number-input` (gap,
app-side). App-level packages are listed in `web-ui.md` and `mobile-ui.md`.
