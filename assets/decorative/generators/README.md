# Decorative generators

Seeded, offline SVG backgrounds (Node ≥ 20, no dependencies). Same seed + palette → byte-identical
output, so each product gets its own backgrounds that can be reproduced later.

```bash
node generate.mjs all --seed 42 --out ../generated-samples                    # all five kinds
node generate.mjs topographic --seed 7 --palette "#052e16,#15803d,#86efac" --out topo.svg
node generate.mjs mesh-gradient --seed 3 --tokens ~/proj/tokens.json --group palette.brand
```

| Kind | Use | Notes |
|---|---|---|
| `mesh-gradient` | hero / section backdrop | 5 blurred ellipses over the lightest colour |
| `grain` | noise overlay on flat colour or gradients | `feTurbulence`; layer with `mix-blend-mode: overlay` |
| `topographic` | quiet texture for dashboards, maps, logistics | marching-squares contours of value noise (~50 kB) |
| `isometric-grid` | technical / construction / real-estate | pattern tile, cheapest to render |
| `blobs` | marketing accents, empty-state backdrops | 4 smooth closed shapes |

- Pick one seed per product and record it in the project's `docs/design/DESIGN.md`.
- Re-palette from the product's tokens. The default is the XFAM `palette.blue` group.
- UI policy §7 applies: decorative only. Mark it `aria-hidden` (the output already has it), and keep text
  contrast measured against the busiest area.
