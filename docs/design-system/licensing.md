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

## Needs review (not downloaded)

| Item | Open question | To unblock |
|---|---|---|
| LottieFiles animations | "Lottie Simple License" allows commercial use and redistribution on the same terms, but forbids compiling files "to replicate … a similar or competing service". The full text returned 403 to automated fetch, and per-file terms vary | A human reads the licence on each chosen file's page and keeps the file in the XFAM project. Process: `assets/animations/lottie/README.md` |
| unDraw, used by hand in XFAM only | Allowed for a single product if downloaded by hand from undraw.co. It must not enter the kit | Designer downloads ≤ 6 scenes into the XFAM repo and records them in XFAM's own asset list |
| JetBrains Mono 2.211 → 2.304 | Not a licence issue (same OFL). Replacing the files affects SoftwareService | Owner decision |
