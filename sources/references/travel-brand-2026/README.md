# Travel brand references — 2026-10-23

Status: **reference-only**. Screenshots in `screens/` show what each site looked like on 2026-10-23, for pattern study only. Do not copy assets, copy, colours or exact layouts. See `SOURCE.md`. Every borrowed pattern is restyled in the UniTravel brand (navy #061f4c/#082f6b/#083575, royal #0c67b9, blue #0d8df2, cyan #11b7ff, orange #ff8617/#ffac50; Montserrat + Vazirmatn) and must work mirrored in RTL.

All sites captured 2026-10-23 at desktop 1440 and mobile 390.

## 1. flydubai — https://www.flydubai.com/en/
`screens/flydubai-desktop.png`, `screens/flydubai-mobile.png`
- **Borrow:** The navy-and-orange airline pattern closest to UniTravel. A photo hero with a centred headline, then a **royal-blue booking card that overlaps the hero's bottom edge**. The card has tabs along its top (Book / Manage / Check in / Flight status / Flight+Hotel), white input tiles inside it, and an orange full-width SEARCH button. Below it: four image-topped service cards with a text link and arrow, a wide promo band (photo on the left, headline and orange pill on the right), and an "Other services" row of **outline line icons in white tiles**. On mobile the card stacks into a 2-column grid with the orange button at full width.
- **Do not copy:** flydubai's blue and orange values, the logo, photography, or the exact tab labels and card proportions.

## 2. KLM — https://www.klm.co.uk/
`screens/klm-desktop.png`, `screens/klm-mobile.png`
- **Borrow:** A full-bleed lifestyle photo with **a navy text panel inset in one corner** (headline, short paragraph, "Get inspired →"), and a white search card underneath on a soft background. The card has trip type and cabin dropdowns, a swap button between From and To, and toggles ("Book with Miles"). **Deal rows**: thumbnail, city with country under it, a "Round trip" chip and a right-aligned "From GBP 1,028*" price, with a footnote explaining the asterisk. This is the honest price-disclosure pattern UniTravel's offer/quote views need. On mobile, an icon tab bar (Book / My Trip / Check-in) sits under the search.
- **Do not copy:** the KLM crown, its blue, the photography, or the "bluebiz"/Flying Blue product language.

## 3. easyJet — https://www.easyjet.com/en/
`screens/easyjet-desktop.png`, `screens/easyjet-mobile.png`
- **Borrow:** A single-brand-colour system that leans fully on orange. The search card sits **at the top of the hero**, ahead of the marketing copy, with field icons and a "Who" field outlined in the accent. Two offer cards float over the photo. Sections are separated by a **slanted, angled divider**, the nearest pattern to UniTravel's curved orange ribbon. The destination deal grid of 6 cards (photo, city, "From X", "from £22.99", month) has a disclosure line under it.
- **Do not copy:** the condensed all-caps headline face, easyJet orange, the photography, or the price formatting.

## 4. Kiwi.com — https://www.kiwi.com/en/
`screens/kiwi-desktop.png`, `screens/kiwi-mobile.png`
- **Borrow:** A dense but calm search card: a Search / AI Mode segmented control above it, a row of options (Return, Economy, passengers, bag counters), and the origin shown as a removable chip. A full-width trust ribbon follows ("No membership fees, no hidden charges ↓"), which works as a **trust strip**. The destination grid is a bento of mixed sizes (one wide tile, smaller tiles, a newsletter panel) with the city name and "Tickets from" over a dark gradient at the bottom of each photo. The guarantee module is a carousel with an illustration.
- **Do not copy:** the 3D characters, Kiwi green, the pixel-pattern background, or the "guarantee" claims (UniTravel cannot claim equivalent guarantees).

## 5. Hopper — https://hopper.com/
`screens/hopper-desktop.png`, `screens/hopper-mobile.png`
- **Borrow:** A **full-bleed rotating photo hero in a container with rounded corners**, a location caption bottom-right ("Canary Islands, Spain") with carousel dots, and a single **pill search bar** (Where | Dates | Guests | round icon button) centred on the image. Nav pills sit on the photo with a glass/outline active state, close to UniTravel's glass pill buttons. The **app promo** block pairs a QR code ("Scan to download") with store ratings in laurel badges and two overlapping phone screens. The footer has a tidy multi-column link grid.
- **Do not copy:** the bunny mascot, the coloured price-calendar visual, the rating badges' artwork, or the store claims.

## 6. Flighty — https://flighty.com/
`screens/flighty-desktop.png`, `screens/flighty-mobile.png`
- **Borrow:** **Status storytelling**: a phone in hand at the centre, ringed by floating notification cards ("Check In is now open", "Gate changed", "Landed 22m early") that fade with distance, and a segmented journey switcher (Preflight / At the airport / After landing). This is the model for UniTravel's request→quote→ticket **status timeline** and for status cards in the app. Typography stays oversized and short, and award badges sit under the subhead. (The lower page animates in on scroll and is blank in the capture.)
- **Do not copy:** the device render, map imagery, airline logos in the cards, the Apple award marks, or the black/yellow scheme.

## 7. Flexport — https://www.flexport.com/
`screens/flexport-desktop.png`, `screens/flexport-mobile.png`
- **Borrow:** A cargo/logistics hero: a muted sea-freight photo with a centred light headline and a single inline CTA (email field plus button), followed by a **product screenshot that overlaps the hero's bottom edge**. The screenshot shows a shipments dashboard with counts, exception dots and a map with pins. Use it as the pattern for UniTravel's **cargo band** and for the **admin console rail** (icon rail plus metric list with red exception markers). A ticker strip runs at the top, nav and labels are in monospace uppercase, and services are listed as an accordion.
- **Do not copy:** the product UI itself, the "AI-powered" positioning, the electric-blue CTA, or the monospace brand voice.

## 8. Maersk — https://www.maersk.com/
`screens/maersk-desktop.png`, `screens/maersk-mobile.png`
- **Borrow:** A **curved accent swoosh**: the cyan shape wraps the hero's bottom corners, the closest live analogue to UniTravel's curved orange ribbon between text and photography. A tabbed tracking card (Tracking / Schedules / Offices) with a single "B/L, container number or parcel" field overlaps the hero; this suits the **cargo tracking** entry and the public request-status lookup. Below come three explainer cards with black pill CTAs and a framed editorial video block. (A temporary site notice covers part of the capture.)
- **Do not copy:** the Maersk star, its cyan, the photography or video, or the shipping-specific field labels.

---

## Synthesis for UniTravel

1. **Hero:** a full-bleed photo (or a muted looping video with a poster fallback and `prefers-reduced-motion` honoured) in a container with rounded corners. The headline sits on the reading-start side, which is right in RTL. **The curved orange ribbon** (Maersk-style swoosh, in #ff8617→#ffac50) separates the copy panel from the photo, and a dashed flight path with a map pin animates once across the ribbon. Glass pill nav on the photo (Hopper).
2. **Search widget:** a royal-blue (#0c67b9→#083575) card overlapping the hero's bottom edge (flydubai/Maersk). It has tabs Flights / Cargo / My request / Status, white input tiles, a swap button that mirrors in RTL, and a full-width orange CTA. On mobile it becomes a 2-column grid with a sticky CTA.
3. **Trust strip:** a thin navy ribbon right under the search (Kiwi), carrying only verifiable statements: licensed agent, the routes UniTravel actually serves, support hours, Persian/English support. Never claim guarantees UniTravel doesn't offer.
4. **How it works:** a horizontal 4-step track (Request → Quote → Pay → Ticket) joined by a dashed flight path. On mobile it becomes vertical, and the steps mirror in RTL.
5. **Destination grid:** a bento (Kiwi) of one wide tile and 4–5 smaller ones, with the city in Vazirmatn/Montserrat over a navy gradient at the bottom of each photo. Show "request a quote" and no prices unless they come from a real offer snapshot.
6. **Services row:** round outline service icons (flights, cargo, visa support, hotels) in white tiles with a cyan stroke (flydubai "Other services").
7. **Cargo band:** a dark navy full-width section. The copy goes on one side, a tracking card (Maersk) on the other, and a framed console screenshot overlaps the band's edge (Flexport). Lane availability is policy data: show disabled lanes as "unavailable", never hide them silently.
8. **App promo:** two overlapping Flutter app screens with floating status cards around them (Flighty), plus a QR code and store badges (Hopper). Add ratings only once they are real.
9. **Result card:** a KLM-style row with airline mark, times, a dashed path with stop count, then baggage and fare-condition chips in **three states** (included / not included / UNKNOWN in amber). The price is on the trailing side with the disclosure footnote. A card with any UNKNOWN chip shows "needs confirmation", not "book".
10. **Status timeline:** a vertical timeline with a glass card per state (Flighty's notification-card style), with an orange current-state dot, navy completed states and grey future states. Keep request, quote, reservation, ticket and payment as separate tracks.
11. **Sign-in:** a split screen with the navy→royal gradient and logo plus dashed path on one side, and a white form card with glass pill secondary actions on the other. Phone-first OTP fields work in LTR digits inside RTL.
12. **Admin console rail and footer:** the console gets a slim navy icon rail with an expandable label drawer and exception counts in red dots (Flexport dashboard). The footer is a multi-column navy link grid (Hopper) with the language switcher (فا/EN) and the store badges, plus an orange hairline above it echoing the ribbon.
