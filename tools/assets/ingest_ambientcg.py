#!/usr/bin/env python3
"""Ingest ambientCG (CC0) materials that Poly Haven lacks into assets/3d/materials/.

    python3 -I tools/assets/ingest_ambientcg.py

Zips are untrusted: only the expected map members are read by exact name, never extracted
wholesale, so archive paths cannot escape the originals folder.
"""
from __future__ import annotations

import sys
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from assetlib import ASSETS, ORIGINALS, TODAY, download, get_json, node, record_original, write_folder_manifest  # noqa: E402

API = "https://ambientcg.com/api/v3/assets"
SOURCE = "ambientCG"
LICENSE = "CC0-1.0"

# kit name → ambientCG id
MATERIALS = {
    "metal-brushed": "Metal009",
    "marble-grey": "Marble012",
    "plastic-white": "Plastic010",
    "rubber-black": "Rubber004",
    "terrazzo": "Terrazzo013",
    "cork": "Cork004",
    "paper-kraft": "Paper006",
}
MAPS = ("Color", "NormalGL", "Roughness", "Metalness", "AmbientOcclusion")


def ingest() -> None:
    folder = ASSETS / "3d/materials"
    per_file: dict[str, dict] = {}
    for name, asset_id in MATERIALS.items():
        asset = get_json(f"{API}?id={asset_id}&include=downloads")["assets"][0]
        dl = next(d for d in asset["downloads"] if d["attributes"] == "1K-JPG")
        source_url = f"https://ambientcg.com/view?id={asset_id}"
        orig = folder / ORIGINALS / name
        archive = download(dl["url"], orig / f"{asset_id}_1K-JPG.zip")
        record_original(archive, dl["url"], source=SOURCE, source_url=source_url, license=LICENSE)
        maps: dict[str, Path] = {}
        with zipfile.ZipFile(archive) as zf:
            members = set(zf.namelist())
            for m in MAPS:
                member = f"{asset_id}_1K-JPG_{m}.jpg"
                if member in members:
                    maps[m] = orig / f"{m.lower()}-1k.jpg"
                    maps[m].write_bytes(zf.read(member))
        if not {"Color", "NormalGL", "Roughness"} <= maps.keys():
            raise RuntimeError(f"{asset_id}: missing required maps, got {sorted(maps)}")
        out = folder / name
        out.mkdir(parents=True, exist_ok=True)
        node("optimize-raster.mjs", str(maps["Color"]), str(out), "color", "--sizes", "1024", "--formats", "webp", "--quality", "80")
        node("optimize-raster.mjs", str(maps["NormalGL"]), str(out), "normal", "--sizes", "1024", "--formats", "webp", "--quality", "90")
        node("pack-arm.mjs", str(out / "arm-1024.webp"), "1024",
             str(maps.get("AmbientOcclusion", "-")), str(maps["Roughness"]), str(maps.get("Metalness", "-")))
        for f in out.iterdir():
            per_file[f"{name}/{f.name}"] = {"source": SOURCE, "source_url": source_url, "license": LICENSE}
        print(f"mat   {name} ← {asset_id} ({', '.join(sorted(maps))})")
    write_folder_manifest(folder, {"retrieved": TODAY}, per_file)


if __name__ == "__main__":
    ingest()
