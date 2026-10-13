# 3D and motion components (web)

React 19 + three.js components that use the kit's 3D assets (`assets/3d`, `assets/icons-3d`). They're
built so the 3D runtime never costs anything until it's actually shown.

| Component | Use | Runtime |
|---|---|---|
| `ModelViewer` | Product/object viewer: GLB + HDRI, optional auto-rotate and drag-orbit | lazy three.js |
| `ProductTurntable` | Slow turntable on a soft contact shadow (product pages, pricing heroes) | lazy three.js |
| `FloatingObjects` | Marketing hero: a few models bobbing, slight pointer parallax | lazy three.js |
| `IsoScene` + `ISO_LAYOUTS` | Isometric domain scenes from tile-based packs (`logistics-yard`, `hotel-lobby`, `retail-store`) | lazy three.js |
| `HdriStage` | Image-based lighting from a kit HDRI preset, for your own `<Canvas>` scenes | three.js |
| `KitModel`, `useKitGLTF`, `Orbit` | Building blocks for custom scenes (meshopt decoder pre-registered) | three.js |
| `Icon3D` | Pre-rendered 3D icon (3dicons / Fluent Emoji) with CSS pointer tilt | none (CSS) |
| `LottiePlayer` | Kit-original Lottie JSON; light SVG renderer, pauses off-screen | lazy lottie-web light |

## Guarantees

- **Never in the initial bundle.** `ModelViewer`, `ProductTurntable`, `FloatingObjects` and `IsoScene`
  import three.js only through `React.lazy` chunks (`*-canvas.tsx`). The chunk loads when the element comes
  within 200 px of the viewport.
- **Poster first.** Every 3D component requires a `poster`. The poster stays visible until the canvas has
  rendered, under `prefers-reduced-motion`, and without WebGL. Kit posters live in `assets/3d/renders/` and
  are rendered with the same `PRODUCT_VIEW` camera, so the cross-fade lines up.
- **Pauses off-screen.** The frame loop is `never` when out of view, and `demand` when nothing animates.
  DPR is capped at 1.5 on small/touch screens and 2 elsewhere.
- **Accessible.** Each component is a `figure role="img"` with a required `alt`. 3D never carries meaning
  on its own. `Icon3D` is decorative by default (`alt=""`).
- **RTL-safe.** No direction-dependent layout. Pointer parallax is symmetric.

## Use

1. **Copy the files.** Copy `components/web/3d/` into `src/components/3d/`. It also needs
   `components/web/motion/` (`use-in-view.ts` → `src/hooks/`, `pointer-surface.tsx`) and `ui/lib/utils.ts`.
2. **Install the packages:**
   `three@0.186.1 @react-three/fiber@9.8.1 lottie-web@5.13.0` (+ `@types/three` dev).
   R3F 9.8 needs React `>=19 <19.4`.
3. **Serve the assets.** Copy the kit assets you use into `public/` keeping their paths (e.g.
   `public/3d/hdri/…`, `public/3d/models/…`, `public/icons-3d/…`). The default `assetBase` is `/`.
   Use `assetBase="https://cdn…/"` for a CDN.
4. **Next.js:** these are client components. Import pages that use them normally; the lazy chunks
   already keep three.js out of the server and initial client bundles.

```tsx
<ModelViewer src="/3d/models/photoreal/laptop.glb" poster="/3d/renders/posters/laptop-640.webp"
  alt="A laptop on a desk" environment="studio" controls />

<IsoScene {...ISO_LAYOUTS["logistics-yard"]} poster="/3d/renders/scenes/logistics-yard-1200.webp"
  alt="Delivery trucks in a depot yard" drift />

<Icon3D name="icons-3d/3dicons/rocket-color" size={96} />
```

## Budgets

The lazy chunk is about 275 kB gzipped (three.js + loaders + R3F; R3F imports all of three, so it does not tree-shake). It never ships in the initial bundle. Kit props are ≤ 300 kB, and
the 1K HDRIs are ≤ 1.5 MB. Keep at most one 3D canvas visible per viewport on mobile.

Verified with the showcase harness (`docs/design-system/showcase`): strict typecheck, Vitest, and a
Playwright WebGL smoke test.
