# Persian fonts — index

Not a font family: this folder only indexes the Persian-capable families in `fonts/`.
Machine-readable: [`catalog.json`](catalog.json). Licences: [`LICENSES.md`](LICENSES.md).
Checksums of the files added on 2026-11-21: [`SHA256SUMS`](SHA256SUMS) (run `sha256sum -c persian/SHA256SUMS` from `fonts/`).

All families are OFL 1.1 (Shabnam and Samim also include Apache-2.0 Latin glyphs from Roboto / Open Sans).
Both licences allow commercial print and web embedding; `OS/2.fsType` is 0 (installable) on every file, so PDFs can embed them.

## Which one for what

| Need | First choice | Alternatives |
|---|---|---|
| UI and body text (web, app) | [`../vazirmatn/`](../vazirmatn/) | [`../estedad/`](../estedad/), [`../noto-sans-arabic/`](../noto-sans-arabic/), [`../shabnam/`](../shabnam/), [`../samim/`](../samim/) |
| Display, headings, logos | [`../estedad/`](../estedad/) (heavy weights) | [`../noto-kufi-arabic/`](../noto-kufi-arabic/), [`../alexandria/`](../alexandria/), [`../sahel/`](../sahel/) Black, [`../lalezar/`](../lalezar/) (poster only) |
| Naskh / serif-like, pairs with a serif Latin | [`../noto-naskh-arabic/`](../noto-naskh-arabic/) | [`../parastoo/`](../parastoo/) |
| Narrow columns | [`../noto-sans-arabic/`](../noto-sans-arabic/) (`wdth` 62.5–100) | — |
| Brand/corporate pairing with IBM Plex | [`../ibm-plex-sans-arabic/`](../ibm-plex-sans-arabic/) | — |

Latin pairings already in the kit: Vazirmatn / Estedad / Noto Sans Arabic with `../inter/`, `../geist/` or `../dm-sans/`;
Noto Naskh Arabic / Parastoo with `../fraunces/` (serif). Every family below carries its own Latin, but its Latin is
rarely the best Latin on the page — set English in the paired Latin family.

## Comparison (verified with fontTools 4.62.1, 2026-11-21)

Coverage = پ چ ژ ک گ ی(U+06CC), ZWNJ U+200C, ۰–۹ (U+06F0–06F9), ٬ ٫ ، ؛ ؟ « », Latin A–Z a–z 0–9 @ . + -.
Every family has GPOS `kern`, `mark` and `mkmk`.

| Family | Folder | Version | Last release | Weights | Variable | `tnum` | Coverage | Maintained | Note |
|---|---|---|---|---|---|---|---|---|---|
| Alexandria | `../alexandria/` | 5.100 | google/fonts 2026-03 (upstream repo 2022) | 100–900 | yes | yes | ZWNJ missing | upstream dormant since 2022 | Geometric Arabic + Latin display; wide, modern. |
| Estedad | `../estedad/` | 8.5 | 2026-03-20 | 100–900 | yes | yes | full | active | Geometric sans, strong at heavy weights; best display choice. |
| IBM Plex Sans Arabic | `../ibm-plex-sans-arabic/` | 1.005 | 2024-11-13 | 400, 500, 600, 700 (kit copy) | no | no | ZWNJ missing | active (IBM/plex) | Neutral corporate sans; pair only with IBM Plex Latin. |
| Lalezar | `../lalezar/` | 1.004 | google/fonts 2026-05 (upstream 2016) | 400 | no | no | ZWNJ missing | upstream dormant since 2016 | Heavy poster face; display sizes only. |
| Noto Kufi Arabic | `../noto-kufi-arabic/` | 2.109 | 2024-02-12 (upstream has 2.110) | 100–900 | yes | yes | full | active | Geometric Kufi; good for short headings, not running text. |
| Noto Naskh Arabic | `../noto-naskh-arabic/` | 2.021 | 2026-01-16 | 400–700 | yes | yes | full | active | Best-maintained Naskh; the serif partner for print. |
| Noto Sans Arabic | `../noto-sans-arabic/` | 2.012 | 2023-11-07 (upstream has 2.013) | 100–900, wdth 62.5–100 | yes | yes | full | active | Safe neutral sans with a width axis; wide script coverage. |
| Parastoo | `../parastoo/` | 2.0.1 | 2019-11-27 | 400, 700 | no | no | full | archived | Naskh-inspired with calligraphic contrast; only 525 glyphs, proportional digits. |
| Sahel | `../sahel/` | 3.4.0 | 2020-02-21 | 300, 400, 600, 700, 900 (+ VF 400–900) | VF has no Latin | no | full (VF: Persian only) | dormant since 2021 | Vazir-derived, slightly compact; Black is a good poster weight. |
| Samim | `../samim/` | 4.0.5 | 2020-04-14 | 400, 500, 700 | no | no | full | archived | Low-contrast, compact sans with Open Sans Latin. |
| Shabnam | `../shabnam/` | 5.0.1 | 2019-11-16 | 100, 300, 400, 500, 700 | no | no | full | archived | Vazir-derived sans with Roboto Latin; friendly, has a Thin. |
| Vazirmatn | `../vazirmatn/` | 33.003 | 2022-06-22 | 100–900 (statics 400–800) | yes | yes | full | low activity (last release 2022) | Most complete modern Persian sans; default for UI and body. |

"ZWNJ missing" means U+200C is not in the font's cmap. Browsers (HarfBuzz) still treat it as an invisible joiner-breaker,
so web text shapes correctly; some desktop apps (older InDesign/Illustrator, Word) may show a box or fall back — check a proof.

Digits: Vazirmatn, Estedad and the three Noto families have `tnum`. Shabnam, Sahel, Samim and IBM Plex have
fixed-width ASCII digits but proportional Persian digits and no `tnum`; Parastoo, Lalezar, Alexandria and Estedad are
proportional by default. For aligned columns of Persian numbers use a `tnum` family.

## Web

```css
@font-face {
  font-family: "Vazirmatn";
  src: url("/fonts/Vazirmatn[wght].woff2") format("woff2");
  font-weight: 100 900;          /* variable: give the range */
  font-display: swap;
}
@font-face {                     /* static family: one rule per weight */
  font-family: "Shabnam";
  src: url("/fonts/Shabnam-Bold.woff2") format("woff2");
  font-weight: 700;
  font-display: swap;
}
:lang(fa) { font-family: "Vazirmatn", sans-serif; letter-spacing: 0; }
```

- Copy the `.woff2` into the project (Next.js: `next/font/local`); woff2 files here are full glyph sets, not subsets.
- `<html lang="fa" dir="rtl">`. Wrap Latin runs, emails, URLs and phone numbers in `<bdi>` or `<span dir="ltr">` so bidi
  doesn't reorder `+98`, `@` or `.`.
- Never `letter-spacing` or `text-transform` Persian text: tracking breaks the cursive joins.
- Tabular figures: `font-variant-numeric: tabular-nums;` (only effective in `tnum` families above).
- Persian digits: format numbers with `Intl.NumberFormat("fa-IR")`; don't use the `FD` (Farsi-digit) font variants,
  they rewrite ASCII digits and break copy/paste and search. The FD/WOL variants were deliberately not copied.
- ZWNJ: type U+200C (نیم‌فاصله) in content — `می‌خواهم`, `کتاب‌ها` — never a space or nothing. Persian keyboard: Shift+Space.
- Use `ی` U+06CC and `ک` U+06A9 in content, not Arabic `ي` U+064A / `ك` U+0643 (normalise user input).

## Print

- Use the `.ttf` files, not the woff2. Install the statics; for variable-only families (Noto Sans/Naskh Arabic) either
  let the app pick named instances or make statics with `fontTools.varLib.instancer` — some RIPs and older apps handle
  variable fonts badly.
- Layout apps need a complex-script composer: InDesign "Adobe World-Ready Paragraph Composer", Illustrator
  "Middle Eastern & South Asian" composer, Affinity 2.x handles it natively. Without it letters render unjoined.
- HTML→PDF (Chromium/Puppeteer, `print-to-pdf`) shapes Persian correctly with the woff2 and embeds subsets as vector.
- Parastoo: `../parastoo/print/Parastoo-Print*.ttf` is upstream's print build (family "Parastoo Print", tighter vertical
  metrics: hhea 1343/-705 vs 2350/-1200), so it sets with sane leading in layout apps.
- Small sizes (business cards): sans faces stay legible around 7–8 pt; Naskh faces have smaller counters and want ~1 pt more.
  Avoid Thin/Light below 8 pt on uncoated stock.
- Always proof the ZWNJ words and Persian digits on the actual output before sending to the printer.
