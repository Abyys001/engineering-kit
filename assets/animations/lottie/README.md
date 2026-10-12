# Lottie — selection process (no files yet)

Status: **needs review.** No Lottie file is in the kit. The 2026-09-28 review didn't find a source whose
licence both permits keeping a curated set in a shared kit and could be fully verified:

| Candidate | Licence found | Verdict |
|---|---|---|
| LottieFiles free animations | "Lottie Simple License": commercial use and redistribution allowed on the same terms. It forbids collecting or compiling files "to replicate or develop a similar or competing service". The full text at lottiefiles.com/page/license returned 403 to automated fetch, and per-file terms can differ | Needs review. Download by hand per file, into the project |
| useAnimations (`react-useanimations` 2.10.0) | npm says MIT, but the repo `LICENSE` is CC-BY with "no redistribution" and "no resalable software/templates" clauses | Rejected: XFAM is resold to exchanges |
| lottie-web 5.13.0 / `@lottiefiles/dotlottie-web` | MIT | Players only, no content. Fine to use as a runtime |

## What XFAM needs, and what to use now

| Category | Use now (no Lottie needed) | Lottie only if |
|---|---|---|
| success / payment success | Lucide `circle-check` + scale-in (`animations/interactions/`, Flutter `AnimatedScale`) | brand wants a drawn checkmark |
| payment pending / loading | `animations/icons/spinner-orbit.svg`, `loader-circle` spin, skeletons | — |
| empty state | static Lucide icon in a soft circle (`EmptyState` in the web/Flutter kits) | — |
| document verification / upload | progress bar + `scan-line` icon pulse | a scanning motion is part of the KYC brand |
| notification | `bell-ring` wiggle (≤ 400 ms, once) | — |

## Adding one later (per file)

1. Pick an animation that is calm, monochrome or two-tone, ≤ 2 s, loops seamlessly or plays once. It must
   recolour through its layer colours. No characters, confetti, or bouncing mascots.
2. Read that file's licence on its page and save the text or a screenshot next to it. Record the author, URL,
   licence, and date in `docs/design-system/asset-catalog.md`.
3. Prefer `.lottie` (dotLottie) under 30 KB. Play it with `@lottiefiles/dotlottie-react` (web) or `lottie`
   (Flutter, pub.dev). Respect `prefers-reduced-motion` and `MediaQuery.disableAnimations`, and show the
   final frame when animation is disabled.
4. Keep it in the **project** (`xfam/.../assets/motion/`) unless its licence explicitly allows keeping it in
   a shared kit.
