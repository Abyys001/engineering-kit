# Circle flags

Every ISO 3166-1 alpha-2 circular flag SVG (265 files, full set added 2026-12-10 for UniTravel) from [HatScripts/circle-flags](https://github.com/HatScripts/circle-flags)
(`circle-flags` npm 2.8.3, MIT — `LICENSE.md`), copied unmodified from `flags/`. Downloaded 2026-09-28.

Used for currencies, countries, exchange pairs, and bank/country selectors.

- `currencies.json` maps 33 ISO 4217 codes to a flag file and the minor units the UI displays.
  Symbols and names come from `Intl` / the app's i18n, not from this file.
- The rest are country flags for bank/residence selectors (`de fr es it nl at be`), destination pickers
  (`pl gr fi ie pt cz hu`, added 2026-11-02 for UniTravel's airport list) and `xx.svg`, the unknown-flag fallback.
- File name = ISO 3166-1 alpha-2 in lower case (`eu` for the euro).

## Using them

- Web: `<img src="/flags/gb.svg" alt="" width="20" height="20">` — decorative next to a currency code,
  so `alt=""`. Don't inline several SVGs in one document: every file uses the same `mask id="a"`, and
  inlined copies collide. Use `<img>` or give each inline copy unique ids.
- Flutter: add the files you need under the app's `assets/flags/`, render them with `flutter_svg`, and wrap
  them in `ExcludeSemantics` when a text label is next to them.
- Need a flag that isn't here? Copy it from the same package version (432 are upstream), add it to this
  folder and to `currencies.json` if it's a currency, and keep one copy only.
- A tenant that needs a different national flag (for example a historical Iranian flag) should supply
  it as a tenant asset. Don't replace a file here.
