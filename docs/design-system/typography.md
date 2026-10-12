# Typography

Tokens: `font`, `font-size`, `font-weight`, and `line-height` in `tokens/xfam-tokens.json`. Files: `fonts/`.

## Families

| Role | Family | Why | Kit path |
|---|---|---|---|
| Latin UI (EN, DE, ES, FR, TR) | Inter 4.1 | Neutral, legible at 13 px, `tnum` tabular figures, latin-ext for Turkish | `fonts/inter/` |
| Persian UI, price boards | Vazirmatn 33.003 | De-facto Persian UI face, 9 weights, `tnum`, Persian and Arabic-Indic digits | `fonts/vazirmatn/` |
| Arabic UI | Vazirmatn, then IBM Plex Sans Arabic | Vazirmatn covers Arabic. Plex is the alternative when a tenant wants a more Arabic (less Persian) texture | `fonts/ibm-plex-sans-arabic/` |
| Identifiers | JetBrains Mono | IBAN/Sheba, card and reference numbers: unambiguous 0/O and 1/l, fixed width for grouping | `fonts/jetbrains-mono/` |

Fallback order is in the tokens: `sans-fa` = Vazirmatn → Inter → system. A Latin word inside Persian text
therefore renders in Vazirmatn's own Latin glyphs, so the line doesn't mix typefaces. Numbers inside an
English page use Inter.

## Scale

| Token | px | Weight | Use |
|---|---|---|---|
| `display` | 32 | 600 | Hero amount, rate-board headline figure |
| `title-lg` | 24 | 600 | Page title |
| `title` | 20 | 600 | Section, card, and sheet titles |
| `body-lg` | 17 | 400/500 | Mobile body, amount inputs, calculator |
| `body` | 15 | 400 | Default body, table cells (default density) |
| `caption` | 13 | 400/500 | Labels, metadata, dense tables |
| `micro` | 11 | 500 | Badges, overlines, chart ticks — never body copy |

Line height: **1.4** for Latin, **1.6** for Persian and Arabic (dots and descenders need room), **1.2**
for single-line numeric displays only. Web switches automatically on `:lang(fa)` and `:lang(ar)`
(`tokens/dist/xfam.css`). Flutter switches in `buildXfamTheme(locale: …)`.

Weights in use: 400, 500, 600, 700. Nothing lighter than 400. Thin Persian strokes break up on
low-DPI screens.

## Numbers

- **Always tabular** in tables, rate boards, calculators, and anything that updates live: web
  `tabular-nums` / `data-numeric`, Flutter `FontFeature.tabularFigures()`. Inter and Vazirmatn support it.
  IBM Plex Sans Arabic doesn't, so render digits in Vazirmatn when Plex is the text face.
- **Digits follow the locale** through `Intl.NumberFormat` / `intl` `NumberFormat`: `fa` → ۰–۹, `ar` → ٠–٩,
  unless the tenant forces Latin digits. Never store or send localized digits. Inputs must accept all
  three digit sets and normalize them to ASCII.
- Amounts show currency minor units from `assets/flags/circle-flags/currencies.json` (IRR 0, KWD 3 …).
- An amount inside RTL text is an isolated LTR run (`<bdi>` / `unicode-bidi: isolate`, Flutter
  `Directionality` or `⁦…⁩`), so the minus sign and currency code stay in the right place.

## Identifiers

IBAN, Sheba, card, and reference numbers use `font-mono`, are grouped in fours (`GB29 NWBK 6016 1331 9268 19`),
are always LTR (`[data-identifier]` on web), can be copied, and are masked by default when sensitive
(`•••• 4821`).
