# Asset pipeline

Local tooling that brings licence-checked assets into `assets/`, optimises them, and keeps them restorable.
Nothing here ships in a product; it's all devDependencies (`npm install` in this folder, Node ≥ 20).

Flow: **source → select → clean → normalise → kit conventions → kit**. Kit file names describe function
(`studio-softbox-neutral`), and the upstream slug stays in each manifest's `source_url`.

## Manifests

| File | Holds | Checked by |
|---|---|---|
| `assets/ASSET-MANIFEST.json` | Every git-ignored original (`assets/**/originals/`): pinned URL, sha256, licence. `"manual": true` = supplied by hand | `fetch-assets.py --verify` |
| `<folder>/manifest.json` | Committed files (sha256, bytes, variant, per-file source/licence) + folder source, licence, tags, use cases | `fetch-assets.py --verify`, `tools/license-audit.py` |
| `<folder>/LICENSE.txt` | Provenance preface + verbatim licence text | `tools/license-audit.py` |

## Commands

```bash
python3 -I tools/assets/fetch-assets.py --restore           # re-download git-ignored originals
python3 -I tools/assets/fetch-assets.py --verify            # hash every committed file + present original
python3 -I tools/assets/check-budget.py                     # size budgets
node tools/assets/check-glb.mjs $(git ls-files '*.glb')     # Khronos validator + meshopt decode

python3 -I tools/assets/ingest_polyhaven.py hdri|materials|models|all
python3 -I tools/assets/ingest_ambientcg.py
python3 -I tools/assets/ingest_model_pack.py kenney [pack] [--list]
python3 -I tools/assets/ingest_model_pack.py <vendor> <pack> --from ~/Downloads/<pack>.zip   # manual zips
python3 -I tools/assets/ingest_fluent_emoji.py
python3 -I tools/assets/ingest_open_doodles.py
```

| Script | Does |
|---|---|
| `optimize-gltf.mjs` | dedup → flatten → join → weld → (simplify) → resample → prune → WebP textures → meshopt. Prints `{bytes, ok}` against `--budget` |
| `optimize-raster.mjs` | AVIF/WebP size ladder + thumbhash (base64) |
| `optimize-svg.mjs` | svgo (keeps `viewBox`). `--current-color` for single-colour art, `--map "#hex=--var"` to expose colours as CSS variables |
| `hdr-preview.mjs` | Radiance `.hdr` → ACES-tone-mapped AVIF preview (sharp can't read HDR) |
| `pack-arm.mjs` | AO + roughness + metalness → one glTF-style ARM WebP |
| `assetlib.py` | Downloads (User-Agent, retries, hash check), manifests, licence files |

## Budgets

- Prop GLB ≤ 300 kB. A hero GLB (marked `"budget": "hero"`) ≤ 1.5 MiB.
- Committed HDRI ≤ 1.5 MiB. The smaller of `.exr`/`.hdr` is committed; if both are over, only the preview is.
- Total committed 3D + 3D-icon + illustration bytes ≤ 60 MiB.
- Optimisation steps down the texture size to 512 → 256, then the triangle ratio to 0.5 → 0.25, until the budget
  holds.
- KTX2 textures are an optional upgrade that needs the external `toktx` binary; WebP is used today.

## Safety

- **Downloads are untrusted.** Zips are read member by member by exact name and never extracted wholesale.
  Paths from APIs are rejected if absolute or containing `..`. Python runs with `-I`.
- **Licences are checked before vendoring.** A model pack is refused unless its own licence file says CC0.
- **Manual sources** (Gumroad, Google Drive, itch.io) have no stable URL. Download the zip in a browser, then
  pass it with `--from`, which pins its sha256.
