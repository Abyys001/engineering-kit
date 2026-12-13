# Travel brand references 2026 (screenshot set)

| Field | Value |
|---|---|
| Project name | travel-brand-2026 — live travel/airline/cargo home pages |
| Source URL | flydubai.com, klm.co.uk, easyjet.com, kiwi.com, hopper.com, flighty.com, flexport.com, maersk.com (per-site URLs in `README.md`) |
| GitHub repository | none — proprietary live websites |
| Category | references (design inspiration) |
| License | Proprietary websites — inspiration only; all rights remain with each owner |
| Original author/organization | Each site's owner (flydubai, KLM, easyJet, Kiwi.com, Hopper, Flighty, Flexport, A.P. Moller-Maersk) |
| Acquired | 2026-10-23 |
| Version / revision | Live home pages as served on 2026-10-23 (desktop 1440×900 viewport, mobile 390×844 iPhone UA); full-page captures capped at ~4200 px desktop / ~3400 px mobile |
| Tool | Playwright 1.64 (headless Chromium, plus Playwright MCP for sites that refused headless HTTP/2) |
| Known dependencies | none |
| Attribution required | Not applicable — nothing here may be reused |
| Status | reference-only — screenshots are not for copying; extract patterns, never pixels |

## Useful for
Pattern-level reference for the UniTravel brand restyle (navy/royal/blue/cyan + orange, Persian-first RTL): hero + booking widget composition, tabbed search cards, deal/result rows, destination grids, cargo tracking bands, app-promo sections, round outline service icons. Read `README.md` for per-site borrow / do-not-copy notes and the UniTravel synthesis.

## Where things live
- `screens/<site-slug>-desktop.png`, `screens/<site-slug>-mobile.png`
- `README.md` — per-site notes and synthesis

## Capture notes
- Read-only browsing; no forms submitted, no sign-ups, bookings or searches.
- Cookie banners were accepted only where they covered the page; Hopper's desktop capture still shows its banner and skeleton deal cards; Maersk shows a site notice; Flighty's lower sections are scroll-animated and render blank.
- Excluded because they served bot challenges or refused the connection (not bypassed): Skyscanner, Turkish Airlines, AJet, Emirates, Qatar Airways, Icelandair.

## Do not copy
Logos, photography, illustrations, 3D characters, icon sets, fonts, copy, and exact layouts/measurements are the owners' property. Do not trace screenshots, sample their colours as tokens, or ship any of these images in a product or the kit.
