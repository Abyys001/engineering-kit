#!/usr/bin/env python3
"""Ingest Poly Haven (CC0) HDRIs, materials and models into assets/3d/ via the public API.

    python3 -I tools/assets/ingest_polyhaven.py hdri|materials|models|all

API terms: unique User-Agent, low volume, no scraping of the website. The "Powered by
Poly Haven" credit applies to apps that call the live API, not to downloaded assets.
Kit names describe function; the Poly Haven slug is kept in each file's source_url.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path, PurePosixPath

sys.path.insert(0, str(Path(__file__).resolve().parent))
from assetlib import (ASSETS, CC0_LEGALCODE_URL, ORIGINALS, TODAY, download, get_json,  # noqa: E402
                      node, record_original, write_folder_manifest, write_licence)

API = "https://api.polyhaven.com"
SOURCE = "Poly Haven"
LICENSE = "CC0-1.0"
LICENSE_URL = "https://polyhaven.com/license"

# kit name → Poly Haven slug
HDRIS = {
    "studio-softbox-neutral": "studio_small_09",
    "studio-photo-bright": "photo_studio_01",
    "studio-warm-wood": "brown_photostudio_02",
    "studio-loft-daylight": "photo_studio_loft_hall",
    "daylight-partly-cloudy": "kloofendal_48d_partly_cloudy_puresky",
    "overcast-soft": "kloppenheim_07_puresky",
    "dusk-sunset-sky": "belfast_sunset_puresky",
    "dawn-warm": "kiara_1_dawn",
    "interior-neutral-room": "cayley_interior",
    "interior-lounge": "lebombo",
}
MATERIALS = {
    "concrete-floor": "concrete_floor_02",
    "concrete-wall": "concrete_wall_003",
    "plaster-grey": "grey_plaster",
    "plywood": "plywood",
    "wood-oak-veneer": "oak_veneer_01",
    "wood-table": "wood_table_001",
    "metal-plate": "metal_plate",
    "fabric-pattern": "fabric_pattern_07",
    "fabric-denim": "denmin_fabric_02",
    "leather-brown": "brown_leather",
    "tiles-interior": "interior_tiles",
    "brick-red": "red_brick",
    "asphalt": "asphalt_01",
}
MODELS = {
    "laptop": "classic_laptop",
    "office-desk": "metal_office_desk",
    "stationery": "stationery_supplies",
    "notepads": "office_notepads",
    "armchair-modern": "modern_arm_chair_01",
    "plant-potted-a": "potted_plant_02",
    "plant-potted-b": "potted_plant_04",
    "camera": "Camera_01",
    "television": "Television_01",
    "desk-lamp": "desk_lamp_arm_01",
    "ceiling-lamp": "modern_ceiling_lamp_01",
    "cardboard-box": "cardboard_box_01",
    "coffee-table": "coffee_table_round_01",
    "coffee-cart": "CoffeeCart_01",
    "food-croissant": "croissant",
    "food-apple": "food_apple_01",
}
PROP_BUDGET = 300_000
HDRI_BUDGET = 1_572_864  # 1.5 MiB
HERO_BUDGET = 1_572_864


def asset_url(slug: str) -> str:
    return f"https://polyhaven.com/a/{slug}"


def fetch_original(f: dict, dest: Path, slug: str) -> Path:
    download(f["url"], dest, expect_md5=f["md5"])
    record_original(dest, f["url"], source=SOURCE, source_url=asset_url(slug), license=LICENSE)
    return dest


def header(tags: list[str], use_cases: list[str]) -> dict:
    return {"source": SOURCE, "source_url": "https://polyhaven.com", "license": LICENSE, "license_url": LICENSE_URL,
            "retrieved": TODAY, "attribution_required": False, "attribution_text": None,
            "tags": tags, "use_cases": use_cases}


def licence(folder: Path) -> None:
    write_licence(folder, CC0_LEGALCODE_URL,
                  f"Assets in this folder from {SOURCE} ({LICENSE_URL}) are dedicated to the public domain\n"
                  f"under CC0 1.0. Retrieved {TODAY}. Per-file source URLs are in manifest.json.")


def ingest_hdri() -> None:
    folder = ASSETS / "3d/hdri"
    per_file: dict[str, dict] = {}
    for name, slug in HDRIS.items():
        files = get_json(f"{API}/files/{slug}")["hdri"]
        exr = fetch_original(files["1k"]["exr"], folder / ORIGINALS / f"{name}-1k.exr", slug)
        hdr = fetch_original(files["1k"]["hdr"], folder / ORIGINALS / f"{name}-1k.hdr", slug)
        fetch_original(files["2k"]["hdr"], folder / ORIGINALS / f"{name}-2k.hdr", slug)
        # Commit whichever 1K encoding is smaller (puresky EXRs are ~4x their .hdr); if both
        # exceed the budget only the preview is committed and the HDRI stays restore-only.
        smallest = min((exr, hdr), key=lambda p: p.stat().st_size)
        committed = []
        for ext in ("exr", "hdr"):
            (folder / f"{name}-1k.{ext}").unlink(missing_ok=True)
        if smallest.stat().st_size <= HDRI_BUDGET:
            target = folder / f"{name}-1k{smallest.suffix}"
            target.write_bytes(smallest.read_bytes())
            committed.append(target.name)
        node("hdr-preview.mjs", str(hdr), str(folder / f"{name}-preview-512.avif"), "512")
        committed.append(f"{name}-preview-512.avif")
        for rel in committed:
            per_file[rel] = {"source_url": asset_url(slug), "license": LICENSE}
        print(f"hdri  {name} ← {slug}: committed {', '.join(committed)}")
    licence(folder)
    write_folder_manifest(folder, header(["hdri", "environment", "lighting"],
                                         ["3D product hero lighting", "3D icon renders", "model viewer environment"]),
                          per_file)


def ingest_materials() -> None:
    folder = ASSETS / "3d/materials"
    per_file: dict[str, dict] = {}
    for name, slug in MATERIALS.items():
        files = get_json(f"{API}/files/{slug}")
        orig = folder / ORIGINALS / name
        # Most textures name the albedo "Diffuse"; colour-variant ones use col_1, col_2… (take the first).
        diffuse = "Diffuse" if "Diffuse" in files else sorted(k for k in files if k.lower().startswith("col"))[0]
        maps = {key: fetch_original(files[src]["1k"]["jpg"], orig / f"{key}-1k.jpg", slug)
                for key, src in (("color", diffuse), ("normal", "nor_gl"), ("arm", "arm"))}
        out = folder / name
        out.mkdir(parents=True, exist_ok=True)
        node("optimize-raster.mjs", str(maps["color"]), str(out), "color", "--sizes", "1024", "--formats", "webp", "--quality", "80")
        node("optimize-raster.mjs", str(maps["normal"]), str(out), "normal", "--sizes", "1024", "--formats", "webp", "--quality", "90")
        node("optimize-raster.mjs", str(maps["arm"]), str(out), "arm", "--sizes", "1024", "--formats", "webp", "--quality", "85")
        for f in out.iterdir():
            per_file[f"{name}/{f.name}"] = {"source": SOURCE, "source_url": asset_url(slug), "license": LICENSE}
        print(f"mat   {name} ← {slug}")
    licence(folder)
    write_folder_manifest(folder, {**header(["pbr", "material", "texture", "tiling"],
                                            ["product scene floors and walls", "3D UI surfaces"]),
                                   "source": "Poly Haven + ambientCG", "source_url": None,
                                   "maps": "color = sRGB albedo; normal = OpenGL (+Y); arm = R ambient occlusion, G roughness, B metalness"},
                          per_file)


def safe_rel(rel: str) -> PurePosixPath:
    p = PurePosixPath(rel)
    if p.is_absolute() or ".." in p.parts:
        raise ValueError(f"unsafe path from API: {rel!r}")
    return p


def ingest_models() -> None:
    folder = ASSETS / "3d/models/photoreal"
    per_file: dict[str, dict] = {}
    report = []
    for name, slug in MODELS.items():
        gltf = get_json(f"{API}/files/{slug}")["gltf"]["1k"]["gltf"]
        orig = folder / ORIGINALS / name
        main = fetch_original(gltf, orig / f"{name}.gltf", slug)
        for rel, f in gltf.get("include", {}).items():
            fetch_original(f, orig / safe_rel(rel), slug)
        out = folder / f"{name}.glb"
        result = {}
        # Shrink textures first, then geometry, until the prop budget is met.
        for size, ratio in ((512, 1), (256, 1), (256, 0.5), (256, 0.25)):
            result = json.loads(node("optimize-gltf.mjs", str(main), str(out), "--texture", str(size),
                                     "--budget", str(PROP_BUDGET), "--simplify", str(ratio)))
            if result["ok"]:
                break
        per_file[f"{name}.glb"] = {"source_url": asset_url(slug), "license": LICENSE, "texture_size": size,
                                   "triangle_ratio": ratio,
                                   "budget": "prop" if result["ok"] else "hero" if result["bytes"] <= HERO_BUDGET else "over-budget"}
        report.append((name, result["bytes"], result["ok"]))
        print(f"model {name} ← {slug}: {result['bytes']:,} B {'ok' if result['ok'] else 'OVER BUDGET'}")
    licence(folder)
    write_folder_manifest(folder, header(["3d", "model", "glb", "photoreal", "props"],
                                         ["product/office hero scenes", "pre-rendered 3D illustrations"]),
                          per_file)


def main() -> int:
    what = sys.argv[1] if len(sys.argv) > 1 else ""
    jobs = {"hdri": ingest_hdri, "materials": ingest_materials, "models": ingest_models}
    if what not in (*jobs, "all"):
        print(__doc__)
        return 2
    for key, job in jobs.items():
        if what in (key, "all"):
            job()
    return 0


if __name__ == "__main__":
    sys.exit(main())
