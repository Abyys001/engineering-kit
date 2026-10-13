# Licensing — design assets and UI packages

Reviewed 2026-09-28. "Verified" means the licence text was read from the downloaded artifact or the
upstream repository, not just the registry's `license` field. Registry-only checks are marked
"registry". "Open source" is never assumed to mean "redistributable". Uncertain items are not downloaded.

## Approved (downloaded into the kit)

| Item | Version | Source URL | Licence | Licence file in kit | Downloaded | Intended use | Commercial redistribution |
|---|---|---|---|---|---|---|---|
| Vazirmatn | 33.003 | https://github.com/rastikerdar/vazirmatn/releases/tag/v33.003 | OFL-1.1 (verified) | `fonts/vazirmatn/OFL.txt` (+ `AUTHORS.txt`) | 2026-09-28 | Persian/Arabic UI, price boards | Yes, bundled with software. The font can't be sold on its own. Reserved names apply to modified versions |
| Inter | 4.1 (font 4.001) | https://github.com/rsms/inter/releases/tag/v4.1 · npm `@fontsource-variable/inter` 5.3.0 | OFL-1.1 (verified) | `fonts/inter/OFL.txt` | 2026-09-28 | Latin UI, numbers | Yes, same OFL terms |
| IBM Plex Sans Arabic | 1.1.0 (font 1.005) | https://github.com/IBM/plex/releases/tag/%40ibm%2Fplex-sans-arabic%401.1.0 | OFL-1.1, Reserved Font Name "Plex" (verified) | `fonts/ibm-plex-sans-arabic/OFL.txt` | 2026-09-28 | Arabic alternative/fallback | Yes. A modified version can't be called "Plex" |
| Lucide icons | 1.48.0 | https://github.com/lucide-icons/lucide · npm `lucide-static` | ISC, includes Feather's MIT notice (verified) | `assets/icons/lucide/LICENSE` | 2026-09-28 | Primary icon family (web + Flutter) | Yes. Keep the notice |
| Phosphor icons (3 more: hand-deposit, hand-withdraw, receipt-x) | 2.1.1 | https://github.com/phosphor-icons/core · npm `@phosphor-icons/core` | MIT (verified, already recorded) | `assets/icons/LICENSES.md` | 2026-09-28 | Finance glyphs Lucide lacks | Yes |
| Circle Flags (41 flags) | 2.8.3 | https://github.com/HatScripts/circle-flags · npm `circle-flags` | MIT (verified) | `assets/flags/circle-flags/LICENSE.md` | 2026-09-28 | Currencies, countries, pairs | Yes. Flags depict states and aren't trademarks, but don't imply endorsement |
| JetBrains Mono | 2.211 | already in kit | OFL-1.1 | `fonts/jetbrains-mono/OFL.txt` | earlier | Identifiers | Yes |
| Poly Haven HDRIs (10), materials (13), models (16) | API 2026-10-12 | https://polyhaven.com/license · https://api.polyhaven.com | CC0-1.0 (verified on the licence page). API ToS: unique User-Agent, no scraping. The "Powered by Poly Haven" credit applies only to apps calling the live API | `assets/3d/{hdri,materials,models/photoreal}/LICENSE.txt` (CC0 legal code + provenance) | 2026-10-12 | 3D lighting, materials, product props | Yes, no attribution |
| ambientCG materials (7) | API v3 2026-10-12 | https://docs.ambientcg.com/license/ | CC0-1.0 (verified) | `assets/3d/materials/LICENSE.txt` | 2026-10-12 | Brushed metal, marble, plastic, rubber, terrazzo, cork, paper | Yes |
| Kenney packs (8: car, roads, commercial, industrial, factory, furniture, food, mini-market) | per-pack zip (pinned URL) | https://kenney.nl/support | CC0-1.0 (verified in each pack's `License.txt`). Don't use the Kenney logo | `assets/3d/models/stylized/kenney/<pack>/LICENSE.txt` (verbatim) | 2026-10-12 | Stylised domain scenes | Yes |
| Microsoft Fluent Emoji 3D (92) | commit `1ffb34c` | https://github.com/microsoft/fluentui-emoji | MIT (LICENSE verified; README states no exclusions). The kit takes no flags or Microsoft marks | `assets/icons-3d/fluent-emoji/LICENSE.txt` (verbatim) | 2026-10-12 | Feedback, empty states, onboarding | Yes, keep the notice |
| Open Doodles (31) | site 2026-10-13 | https://www.opendoodles.com | CC0-1.0 (verified on the site) | `assets/illustrations/people/doodles/LICENSE.txt` | 2026-10-13 | Friendly people illustrations | Yes |
| 3dicons (116 × clay + colour) | site 2026-10-13 | https://3dicons.co (FAQ) · github.com/realvjy/3dicons | CC0-1.0 (verified on the FAQ and in the repo). Public 400 px previews used; brand logos and seasonal icons excluded | `assets/icons-3d/3dicons/LICENSE.txt` | 2026-10-13 | 3D icon accents | Yes |
| Quaternius packs (sushi restaurant, animated men/women, simple buildings, stylized nature) | 2026-10-13 | quaternius.com pack pages / quaternius.itch.io | CC0-1.0 (pack `License*.txt`, or the official pack page where none ships) | `assets/3d/models/stylized/quaternius/<pack>/LICENSE.txt` | 2026-10-13 | Characters, restaurant, buildings, nature | Yes |
| KayKit packs (restaurant, city builder, furniture bits) | 1.0 FREE | kaylousberg.itch.io | CC0-1.0 (pack `License.txt` + itch "Asset license" field) | `assets/3d/models/stylized/kaykit/<pack>/LICENSE.txt` | 2026-10-13 | Restaurant, city, interiors | Yes |
| Open Peeps (93) + Humaaans site scenes (5) | site 2026-10-13 | openpeeps.com · humaaans.com | CC0-1.0 (verified on each site) | `assets/illustrations/people/{peeps,humaaans-scenes}/LICENSE.txt` | 2026-10-13 | People illustrations | Yes |

Web and Flutter packages recommended in `web-ui.md` and `mobile-ui.md` are MIT, ISC, BSD-3-Clause, or
Apache-2.0 per their registries (npm `license` field; pub mirror `license:` score tags). Packages that the
kit components actually import are listed with versions in `asset-catalog.md` → *Packages*.

## Rejected

| Item | Reason | Evidence |
|---|---|---|
| unDraw illustrations | Licence forbids distributing assets "in packs or otherwise" and any "automated … download" without consent. A curated kit folder is a pack, and a scripted download is automated. Use in a single product is allowed | https://undraw.co/license (read 2026-09-28) |
| useAnimations (`react-useanimations` 2.10.0) | npm says MIT, but the repo LICENSE is CC-BY + "You do not have the rights to redistribute… For any resalable … software programs, web templates, app templates … you should not include our graphics". XFAM is sold to exchanges | https://github.com/useAnimations/react-useanimations/blob/master/LICENSE |
| React Bits (in `sources/`) | MIT + Commons Clause forbids redistribution in a kit (existing kit decision) | `sources/CURATION.md` |
| `lucide_icons` (pub) 0.257.0 | Stale since 2023-06, Lucide names drifted. Licence is fine (ISC); rejected on maintenance | pub mirror |
| Vazirmatn FD/UI/NL/RD variants | Not a licence issue. Rejected as unnecessary duplication (digits come from formatting) | — |
| Remix Icon (copied into the kit) | Remix Icon License v1.0 (Jan 2026) bans standalone icon packs/libraries, rival sets and logo use. npm still says Apache-2.0; the repo licence wins | https://github.com/Remix-Design/RemixIcon/blob/master/License (read 2026-10-13) |
| Unsplash / Pexels / Pixabay libraries | Anti-compilation or anti-standalone-redistribution terms. Projects take individual files | `assets/LINK-ONLY.md` |
| illlustrations.co new/premium sets | Forbids standalone packs and kits whose primary value is the illustrations | https://illlustrations.co/license (read 2026-10-12) |

## Needs review (not downloaded)

| Item | Open question | To unblock |
|---|---|---|
| LottieFiles animations | "Lottie Simple License" allows commercial use and redistribution on the same terms, but forbids compiling files "to replicate … a similar or competing service". The full text returned 403 to automated fetch, and per-file terms vary | A human reads the licence on each chosen file's page and keeps the file in the XFAM project. Process: `assets/animations/lottie/README.md` |
| unDraw, used by hand in XFAM only | Allowed for a single product if downloaded by hand from undraw.co. It must not enter the kit | Designer downloads ≤ 6 scenes into the XFAM repo and records them in XFAM's own asset list |
| JetBrains Mono 2.211 → 2.304 | Not a licence issue (same OFL). Replacing the files affects SoftwareService | Owner decision |
| Humaaans full mix-and-match library | CC0 (resolved), but distributed only via Gumroad/Blush, whose free checkout asks for an email address | Owner downloads the zip once; then ingest. The 5 site scenes are already vendored |
| 3dicons 2400 px renders / Blender sources | CC0; only in the Gumroad "Download all" zip (email checkout) | Not needed for 128/256 px icons; ingest by hand if large renders are wanted |
