# Motion primitives (web)

Small, dependency-free React 19 + Tailwind v4 motion kit, promoted from SoftwareService (Nexora Labs).
Everything is transform/opacity-only, pauses off-screen, and is inert under `prefers-reduced-motion`
and on touch where it relies on a pointer.

| File | What it does |
|---|---|
| `use-in-view.ts` | `useInView()` IntersectionObserver hook + `prefersReducedMotion()` / `hasFinePointer()` |
| `reveal.tsx` | `<Reveal variant="up/left/right/scale/fade" delay>`: scroll-in entrance; content visible without JS |
| `animated-counter.tsx` | `<AnimatedCounter value prefix suffix>`: counts up once visible; SSR shows final value |
| `pointer-surface.tsx` | Publishes pointer as `--mx/--my` (px) and `--px/--py` (-1..1) for CSS-only glow / image shift |
| `magnetic.tsx` | `<Magnetic>` pulls a CTA a few px toward the cursor |
| `live-region.tsx` | Sets `data-live="on/off"` so continuous CSS animations pause off-screen |
| `motion.css` | `@utility` classes: `card-lift`, `card-glow`, `reveal-extra`, `decor-drift`, `pointer-shift`, `arrow-nudge`, `link-underline`, `window`, `scanlines`, `bg-dots`, `media-screen`, `pixelated`, `font-pixel`, plus `.animate-marquee/orbit/dash/blink/pulse-ring/scan` |

## Use
1. Copy the files into the project (`src/components/motion/`, hook into `src/hooks/`), fix the `@/` import paths.
2. Paste `motion.css` into `globals.css` after the theme; define `--lime` (accent) and `--ink-800` (surface).
3. Card hover patterns: combine per context, never the same everywhere:
   lift = `card-lift` · glow = `<PointerSurface className="card-glow">` · reveal = `group` + `reveal-extra` child ·
   motion = `group` + `decor-drift` child · image shift = `<PointerSurface>` + `pointer-shift` child · magnetic CTA = `<Magnetic>`.

Licence: kit-original.
