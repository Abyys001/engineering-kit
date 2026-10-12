# Fonts

Shared font library. Every font downloaded or found on this machine is kept here,
one folder per family (kebab-case), with its licence file next to it.

| Family | Folder | Licence | Version · files | Used by |
|---|---|---|---|---|
| Boldonse | `boldonse/` | OFL 1.1 | `Boldonse-Regular.ttf` (single weight 400), `*-latin.woff2` | SoftwareService (headings) |
| DM Sans | `dm-sans/` | OFL 1.1 | variable `DMSans[opsz,wght].ttf` + italic, `*-latin.woff2` | SoftwareService (body) |
| IBM Plex Sans Arabic | `ibm-plex-sans-arabic/` | OFL 1.1 | release `@ibm/plex-sans-arabic@1.1.0` (font 1.005) · static `IBMPlexSansArabic-{Regular,Medium,SemiBold,Bold}.ttf` + `.woff2`; no variable upstream, no `tnum` | XFAM (Arabic alternative/fallback) |
| Inter | `inter/` | OFL 1.1 | `rsms/inter` v4.1 (font 4.001) · `InterVariable.ttf` (opsz+wght), static `Inter-{Regular,Medium,SemiBold,Bold}.ttf` for Flutter; `Inter-Variable-latin.woff2` + `Inter-Variable-latin-ext.woff2` from `@fontsource-variable/inter` 5.3.0 (latin-ext covers Turkish/German/French/Spanish). Has `tnum` | XFAM (Latin UI, numbers) |
| JetBrains Mono | `jetbrains-mono/` | OFL 1.1 | font 2.211 (upstream is 2.304 — not upgraded, see below) · variable `JetBrainsMono[wght].ttf`, `*-latin.woff2` | SoftwareService (terminal labels, data), XFAM (IBAN/reference numbers) |
| Silkscreen | `silkscreen/` | OFL 1.1 | `Silkscreen-Regular.ttf` (single weight, pixel), `*-latin.woff2` | SoftwareService (pixel accents) |
| Vazirmatn | `vazirmatn/` | OFL 1.1 | `rastikerdar/vazirmatn` v33.003 · `Vazirmatn[wght].ttf` + `Vazirmatn[wght].woff2` (full: Arabic + Latin), static `Vazirmatn-{Regular,Medium,SemiBold,Bold}.ttf` for Flutter. Has `tnum`, Persian and Arabic-Indic digits | XFAM (Persian/Arabic UI, price boards) |

- `.ttf` = full source files (all scripts); `*-latin.woff2` = latin subset for the web.
- Web projects: copy the `.woff2` into the project and load it with `next/font/local`
  (self-hosted, so builds don't need network access to Google Fonts).
- Flutter: declare the static `.ttf` files per weight in `pubspec.yaml` (bundled; never `google_fonts`
  or any runtime download). JetBrains Mono ships variable only — use `FontVariation('wght', …)`.
- Vazirmatn's Farsi-digit (`FD`), round-dot, UI and non-Latin variants were not copied: Persian digits
  come from locale-aware number formatting, not from a font that rewrites ASCII digits.
- Other copies on this machine are not the source of truth: `~/.local/share/fonts/Vazirmatn-*`
  (v33.003, sha256-identical to the release statics), and Vazirmatn/Inter files inside `SmartExchange`,
  `PardisPanel`, `TradeBot`, `Avora` (no licence file beside them).
- JetBrains Mono 2.211 → 2.304: pending an explicit decision because SoftwareService uses the current
  files. Tracked in `docs/design-system/acquisition-report.md`.
