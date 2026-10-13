# 3D assets

| Folder | Content | Licence |
|---|---|---|
| `hdri/` | 10 environment maps (studio ×4, daylight, overcast, dusk, dawn, interior ×2): 1K `.exr`/`.hdr` + 512 px AVIF preview. 2K restorable | CC0 (Poly Haven) |
| `materials/<name>/` | 20 tiling PBR materials: `color-1024.webp` (sRGB), `normal-1024.webp` (OpenGL +Y), `arm-1024.webp` (R AO, G roughness, B metalness) | CC0 (Poly Haven, ambientCG) |
| `models/photoreal/` | 16 props (laptop, desk, lamps, plants, food…) as meshopt GLB | CC0 (Poly Haven) |
| `models/stylized/kenney/<pack>/` | 525 low-poly GLBs in 8 packs (vehicles, roads, city, industrial, factory, furniture, food, mini-market) | CC0 (Kenney) |

- **Loading (three.js):** use `GLTFLoader` with `setMeshoptDecoder(MeshoptDecoder)` (from
  `three/examples/jsm/libs/meshopt_decoder.module.js`). Load EXR with `EXRLoader` and HDR with `HDRLoader`
  (`RGBELoader` on older three).
- **Mobile apps:** ship pre-rendered images rather than a 3D runtime (Phase 2 scene recipes).
- **Large originals** (`originals/`) are git-ignored. Restore them with
  `python3 -I tools/assets/fetch-assets.py --restore`.
