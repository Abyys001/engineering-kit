# animations/

Pure CSS/SVG animation snippets (no Lottie files here — see below for why).

- `icons/` — small looping icon-scale animations: `pulse-ring.svg`, `spinner-orbit.svg`,
  `blinking-cursor.svg`, `typing-caret.svg`
- `cards/` — card-level effects: `shimmer.css` (loading skeleton), `gradient-border-sweep.css`
  (animated conic-gradient border), `hover-lift.css` (hover/focus lift)
- `backgrounds/` — larger looping motifs: `scanning-line.svg`, `data-flow-dash.svg`
- `interactions/` — micro-interaction CSS: `count-up.css`, `focus-ring-pulse.css`,
  `button-press.css`

Every `.svg` here is self-contained (inline `<style>` + CSS `@keyframes`, no SMIL `<animate>`)
and respects `prefers-reduced-motion: reduce`. Every `.css` file has a usage comment at the top.

## Why there's no Lottie here

Lottie animations (After Effects exports as JSON) need actual designed motion content, not
just a player. `lottie-web` and `@lottiefiles/lottie-player` (both MIT) are renderers — neither
ships a library of reusable, clearly-licensed *animation content*. LottieFiles' own public
catalogue is under LottieFiles' own "Simple License" (free for use, but not CC0/MIT and not
redistributable as part of a third-party asset kit), and no MIT/CC0 Lottie JSON set was found
verifiable enough to vendor here without risking a false license claim.

If a project needs Lottie:
- Source individual files directly from [LottieFiles](https://lottiefiles.com) under their
  Simple License (read the per-animation terms — some require attribution, some forbid resale)
  and keep them in the *project*, not this shared kit, since the license is per-download.
- Or commission/author one and drop it under a kit-owned license once it exists.
- `lottie-web` (MIT) or `@lottiefiles/dotlottie-web` (MIT) are fine choices for the player/runtime
  itself — it's the animation *content* that needs per-file license tracking.
