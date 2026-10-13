# Pre-rendered 3D (kit-original)

Rendered from kit CC0 models with `docs/design-system/showcase/scripts/render-posters.mjs` (headless Chromium +
SwiftShader WebGL, HDRI-lit, transparent background).

| Folder | Content | Use |
|---|---|---|
| `posters/` | `<model>-{320,640}.{avif,webp}`, three-quarter `PRODUCT_VIEW` | `poster` of ModelViewer / ProductTurntable / FloatingObjects; static product art |
| `scenes/` | `<layout>-{600,1200}.{avif,webp}` for each `ISO_LAYOUTS` scene | `poster` of IsoScene; hero/empty-state art |
| `sequences/<model>/` | `frame-00…23-256.webp`, one full turn | Flutter `AnimatedIllustration` (mobile ships images, not a 3D runtime) |

Re-render after changing a model, an HDRI, `PRODUCT_VIEW` or `ISO_LAYOUTS`:
`cd docs/design-system/showcase && node scripts/render-posters.mjs [name-filter]`.
