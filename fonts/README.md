# Fonts

Shared font library. Every font downloaded or found on this machine is kept here,
one folder per family (kebab-case), with its licence file next to it.

| Family | Folder | Licence | Version · files | Used by |
|---|---|---|---|---|
| Archivo | `archivo/` | OFL 1.1 | `google/fonts` `ofl/archivo` (font 2.001) · variable `Archivo[wdth,wght].ttf` (wdth 62–125, wght 100–900); `Archivo-Variable-latin.woff2` subset with pyftsubset (all layout features) | Abyys personal site (display, expanded/condensed) |
| Alexandria | `alexandria/` | OFL 1.1 | `google/fonts` `ofl/alexandria` (font 5.100) · variable `Alexandria[wght].ttf` (wght 100–900, Arabic + Latin), static `static/Alexandria-{SemiBold,Bold,ExtraBold}.ttf` (instanced with fontTools) for Flutter; `web/Alexandria-Variable.woff2` (full), `web/Alexandria-Variable-arabic.woff2` (pyftsubset: Arabic, Persian and basic Latin, all layout features). Full Persian coverage, has `tnum` | UniTravel (Persian display, ADR-0023) |
| Boldonse | `boldonse/` | OFL 1.1 | `Boldonse-Regular.ttf` (single weight 400), `*-latin.woff2` | SoftwareService (headings) |
| DM Sans | `dm-sans/` | OFL 1.1 | variable `DMSans[opsz,wght].ttf` + italic, `*-latin.woff2` | SoftwareService (body) |
| Estedad | `estedad/` | OFL 1.1 | `aminabedi68/Estedad` release 8.5 · variable `Estedad[wght].ttf` + `Estedad[wght].woff2` (full: Arabic + Latin), static `Estedad-{Regular,Medium,SemiBold,Bold}.ttf` (instanced) for Flutter. Has `tnum`, Persian and Arabic-Indic digits | XFAM (Persian/Arabic UI and display, replaces Vazirmatn) |
| Hanken Grotesk | `hanken-grotesk/` | OFL 1.1 | `google/fonts` `ofl/hankengrotesk` (font 3.013) · variable `HankenGrotesk[wght].ttf`, `web/HankenGrotesk-Variable.woff2`. No `tnum` | Evaluated for UniTravel 2026-11-01, not used |
| IBM Plex Sans Arabic | `ibm-plex-sans-arabic/` | OFL 1.1 | release `@ibm/plex-sans-arabic@1.1.0` (font 1.005) · static `IBMPlexSansArabic-{Regular,Medium,SemiBold,Bold}.ttf` + `.woff2`; no variable upstream, no `tnum` | XFAM (Arabic alternative/fallback) |
| Figtree | `figtree/` | OFL 1.1 | `google/fonts` `ofl/figtree` (font 2.002) · variable `Figtree[wght].ttf` (wght 300–900), static `static/Figtree-{Regular,Medium,SemiBold,Bold,ExtraBold}.ttf` (instanced with fontTools) for Flutter; `web/Figtree-Variable.woff2` (all glyphs, 28 KB). Has `tnum`, covers Turkish | UniTravel (Latin text and UI, ADR-0023) |
| Fraunces | `fraunces/` | OFL 1.1 | `undercasetype/Fraunces` release 1.000 · variable `Fraunces[SOFT,WONK,opsz,wght].ttf` + italic, static `Fraunces72pt-{Regular,SemiBold,Bold}.ttf` for Flutter; release web `.woff2` and `Fraunces-Variable-latin.woff2` / `Fraunces-Italic-Variable-latin.woff2` subsets (pyftsubset, all layout features) | UniTravel until 2026-10-23 (replaced by Montserrat, real brand) |
| Geist | `geist/` | OFL 1.1 | `vercel/geist-font` v1.7.2 (font 1.800) · variable `Geist[wght].ttf`, static `Geist-{Regular,Medium,SemiBold,Bold}.ttf` for Flutter; `Geist-Variable-latin.woff2` + `-latin-ext.woff2` from `@fontsource-variable/geist` 5.3.0. Has `tnum` | XFAM (Latin UI, display, figures) |
| Geist Mono | `geist-mono/` | OFL 1.1 | `vercel/geist-font` v1.7.2 (font 1.700) · variable `GeistMono[wght].ttf`, static `GeistMono-{Regular,Medium,SemiBold}.ttf`; `GeistMono-Variable-latin.woff2` from `@fontsource-variable/geist-mono` 5.3.0 | XFAM (IBAN, references, logs) |
| Inter | `inter/` | OFL 1.1 | `rsms/inter` v4.1 (font 4.001) · `InterVariable.ttf` (opsz+wght), static `Inter-{Regular,Medium,SemiBold,Bold}.ttf` for Flutter; `Inter-Variable-latin.woff2` + `Inter-Variable-latin-ext.woff2` from `@fontsource-variable/inter` 5.3.0 (latin-ext covers Turkish/German/French/Spanish). Has `tnum` | XFAM (Latin UI, numbers) |
| JetBrains Mono | `jetbrains-mono/` | OFL 1.1 | font 2.211 (upstream is 2.304 — not upgraded, see below) · variable `JetBrainsMono[wght].ttf`, `*-latin.woff2` | SoftwareService (terminal labels, data), XFAM (IBAN/reference numbers) |
| Lalezar | `lalezar/` | OFL 1.1 | `google/fonts` `ofl/lalezar` (font 1.004) · single weight `Lalezar-Regular.ttf`, `web/Lalezar.woff2`. Full Persian coverage, heavy poster display, no `tnum` | Evaluated for UniTravel 2026-11-01, not used |
| Manrope | `manrope/` | OFL 1.1 | `google/fonts` `ofl/manrope` (font 4.505) · variable `Manrope[wght].ttf` (wght 200–800), `web/Manrope-Variable.woff2`. Has `tnum` | Evaluated for UniTravel 2026-11-01, not used |
| Montserrat | `montserrat/` | OFL 1.1 | `google/fonts` `ofl/montserrat` · variable `Montserrat[wght].ttf` (wght 100–900), static `static/Montserrat-{Regular,Medium,SemiBold,Bold,ExtraBold}.ttf` (instanced with fontTools) for Flutter; `web/Montserrat-Variable-latin.woff2` + `-latin-ext.woff2` from `@fontsource-variable/montserrat` 5.3.0 | UniTravel (brand: Latin display and logo, from unitravels.co.uk; text moved to Figtree 2026-11-01) |
| Noto Kufi Arabic | `noto-kufi-arabic/` | OFL 1.1 | `google/fonts` `ofl/notokufiarabic` (font 2.109) · variable `NotoKufiArabic[wght].ttf`, `web/NotoKufiArabic-Variable.woff2`. Full Persian coverage, has `tnum` | Evaluated for UniTravel 2026-11-01, not used |
| Noto Naskh Arabic | `noto-naskh-arabic/` | OFL 1.1 | `google/fonts` `ofl/notonaskharabic` (font 2.021) · variable `NotoNaskhArabic[wght].ttf` (wght 400–700), `web/NotoNaskhArabic-Variable.woff2` (full, fontTools). Naskh (serif-like), full Persian coverage, has `tnum` | Added 2026-11-21 for the bilingual business card test |
| Noto Sans Arabic | `noto-sans-arabic/` | OFL 1.1 | `google/fonts` `ofl/notosansarabic` (font 2.012) · variable `NotoSansArabic[wdth,wght].ttf` (wght 100–900, wdth 62.5–100), `web/NotoSansArabic-Variable.woff2` (full, fontTools). Full Persian coverage, has `tnum` | Added 2026-11-21 for the bilingual business card test |
| Parastoo | `parastoo/` | OFL 1.1 | `rastikerdar/parastoo-font` v2.0.1 (archived) · static `Parastoo{,-Bold}.ttf` (400/700), upstream print build `print/Parastoo-Print{,-Bold}.ttf` (family "Parastoo Print", tighter vertical metrics), `web/*.woff2` (full, fontTools). Naskh-inspired, full Persian coverage, no `tnum` | Added 2026-11-21 for the bilingual business card test |
| Plus Jakarta Sans | `plus-jakarta-sans/` | OFL 1.1 | `google/fonts` `ofl/plusjakartasans` (font 2.071) · variable `PlusJakartaSans[wght].ttf` (wght 200–800), `web/PlusJakartaSans-Variable.woff2`. Has `tnum` | Evaluated for UniTravel 2026-11-01, not used |
| Readex Pro | `readex-pro/` | OFL 1.1 (Reserved Font Name "RevReading Lexend") | `google/fonts` `ofl/readexpro` (font 1.205) · variable `ReadexPro[HEXP,wght].ttf`, `web/ReadexPro-Variable.woff2`. **Unsuitable for Persian**: no پ چ ژ ک گ ی or Persian digits; no `tnum` | Evaluated for UniTravel 2026-11-01, rejected |
| Sahel | `sahel/` | OFL 1.1 | `rastikerdar/sahel-font` v3.4.0 · static `Sahel{,-Light,-SemiBold,-Bold,-Black}.ttf` (300–900), `Sahel-VF.ttf` (wght 400–900, **no Latin**), `web/*.woff2` (full, fontTools). Full Persian coverage, no `tnum` | Added 2026-11-21 for the bilingual business card test |
| Saira | `saira/` | OFL 1.1 | `google/fonts` `ofl/saira` (font 1.101) · variable `Saira[wdth,wght].ttf`, static `Saira-{Regular,Medium,SemiBold,Bold}.ttf` (instanced at wdth 100) for Flutter; `Saira-Variable-latin.woff2` + `-latin-ext.woff2` (wght axis only) from `@fontsource-variable/saira` 5.3.0. Has `tnum` | Evaluated for XFAM display 2026-10-13, replaced by Geist |
| Samim | `samim/` | OFL 1.1 + Apache 2.0 (Latin from Open Sans) | `rastikerdar/samim-font` v4.0.5 (archived) · static `Samim{,-Medium,-Bold}.ttf` (400/500/700), `web/*.woff2` (full, fontTools). Full Persian coverage, no `tnum` | Added 2026-11-21 for the bilingual business card test |
| Shabnam | `shabnam/` | OFL 1.1 + Apache 2.0 (Latin from Roboto) | `rastikerdar/shabnam-font` v5.0.1 (archived) · static `Shabnam{,-Thin,-Light,-Medium,-Bold}.ttf` (100–700), `web/*.woff2` (full, fontTools). Full Persian coverage, no `tnum` | Added 2026-11-21 for the bilingual business card test |
| Silkscreen | `silkscreen/` | OFL 1.1 | `Silkscreen-Regular.ttf` (single weight, pixel), `*-latin.woff2` | SoftwareService (pixel accents) |
| Vazirmatn | `vazirmatn/` | OFL 1.1 | `rastikerdar/vazirmatn` v33.003 · `Vazirmatn[wght].ttf` + `Vazirmatn[wght].woff2` (full: Arabic + Latin), static `Vazirmatn-{Regular,Medium,SemiBold,Bold,ExtraBold}.ttf` for Flutter (ExtraBold instanced at wght 800, 2026-10-23). Has `tnum`, Persian and Arabic-Indic digits | XFAM (Persian/Arabic UI, price boards), UniTravel (Persian text and UI, logo) |

- `.ttf` = full source files (all scripts); `*-latin.woff2` = latin subset for the web.
- Web projects: copy the `.woff2` into the project and load it with `next/font/local`
  (self-hosted, so builds don't need network access to Google Fonts).
- Flutter: declare the static `.ttf` files per weight in `pubspec.yaml` (bundled; never `google_fonts`
  or any runtime download). JetBrains Mono ships variable only — use `FontVariation('wght', …)`.
- Vazirmatn's Farsi-digit (`FD`), round-dot, UI and non-Latin variants were not copied: Persian digits
  come from locale-aware number formatting, not from a font that rewrites ASCII digits.
  Same for the Shabnam, Sahel, Samim and Parastoo `FD` / without-Latin (`WOL`) variants (added 2026-11-21).
- Persian index: [`persian/`](persian/) — which Persian family for what, coverage/`tnum`/maintenance comparison,
  licences (`LICENSES.md`), `catalog.json` and `SHA256SUMS`. Holds no font files.
- Other copies on this machine are not the source of truth: `~/.local/share/fonts/Vazirmatn-*`
  (v33.003, sha256-identical to the release statics), and Vazirmatn/Inter files inside `SmartExchange`,
  `PardisPanel`, `TradeBot`, `Avora` (no licence file beside them).
- JetBrains Mono 2.211 → 2.304: pending an explicit decision because SoftwareService uses the current
  files. Tracked in `docs/design-system/acquisition-report.md`.
