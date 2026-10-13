#!/usr/bin/env python3
"""Ingest stylised CC0 model packs (Kenney, Quaternius, KayKit) into assets/3d/models/stylized/.

    python3 -I tools/assets/ingest_model_pack.py kenney                  # every Kenney pack (pinned URLs)
    python3 -I tools/assets/ingest_model_pack.py kenney car-kit --list   # print the GLBs inside a pack
    python3 -I tools/assets/ingest_model_pack.py quaternius sushi-restaurant --from ~/Downloads/x.zip

Quaternius (Google Drive) and KayKit (itch.io) have no stable download URL, so their zips
are supplied by hand with --from. The zip is pinned by sha256 in ASSET-MANIFEST.json with
"manual": true.

Each pack must ship a licence file that says CC0, or it is refused. Zips are untrusted:
members are read by exact name and never extracted wholesale.
"""
from __future__ import annotations

import argparse
import fnmatch
import re
import shutil
import sys
import tempfile
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from assetlib import (ASSETS, KIT, ORIGINALS, TODAY, download, load_global, node,  # noqa: E402
                      record_original, sha256, write_folder_manifest)

PROP_BUDGET = 300_000
HERO_BUDGET = 1_572_864

# vendor → pack → {url (None = manual), page, select (fnmatch on GLB file names), tags, use_cases}
PACKS: dict[str, dict[str, dict]] = {
    "kenney": {
        "car-kit": {
            "url": "https://kenney.nl/media/pages/assets/car-kit/1a312ec241-1775131960/kenney_car-kit.zip",
            "page": "https://kenney.nl/assets/car-kit",
            "select": ["ambulance", "box", "cone", "delivery*", "firetruck", "garbage-truck", "police", "sedan",
                       "suv", "taxi", "tractor", "truck*", "van"],
            "tags": ["vehicles", "logistics", "delivery"], "use_cases": ["logistics yard", "delivery tracking hero"],
        },
        "city-kit-roads": {
            "url": "https://kenney.nl/media/pages/assets/city-kit-roads/74288c9459-1791628607/kenney_city-kit-roads.zip",
            "page": "https://kenney.nl/assets/city-kit-roads",
            "select": ["road-straight", "road-bend", "road-crossroad", "road-intersection", "road-end",
                       "road-crossing", "road-roundabout", "light-square", "road-sign-*", "construction-*", "dumpster"],
            "tags": ["roads", "city", "logistics"], "use_cases": ["route and delivery scenes"],
        },
        "city-kit-commercial": {
            "url": "https://kenney.nl/media/pages/assets/city-kit-commercial/a742d900eb-1753115042/kenney_city-kit-commercial_2.1.zip",
            "page": "https://kenney.nl/assets/city-kit-commercial",
            "select": ["building-*", "low-detail-building-a", "low-detail-building-b"],
            "tags": ["buildings", "city", "retail", "office"], "use_cases": ["real-estate and storefront scenes"],
        },
        "city-kit-industrial": {
            "url": "https://kenney.nl/media/pages/assets/city-kit-industrial/0ec35b139d-1788171848/kenney_city-kit-industrial_2.0.zip",
            "page": "https://kenney.nl/assets/city-kit-industrial",
            "select": ["building-*", "chimney-*", "tank*", "detail-tank"],
            "tags": ["industrial", "factory", "warehouse"], "use_cases": ["manufacturing and warehouse scenes"],
        },
        "factory-kit": {
            "url": "https://kenney.nl/media/pages/assets/factory-kit/edaac9d4f6-1777639602/kenney_factory-kit_3.0.zip",
            "page": "https://kenney.nl/assets/factory-kit",
            "select": ["*"],
            "tags": ["factory", "conveyor", "manufacturing"], "use_cases": ["production line scenes"],
        },
        "furniture-kit": {
            "url": "https://kenney.nl/media/pages/assets/furniture-kit/440e0608a4-1677580847/kenney_furniture-kit.zip",
            "page": "https://kenney.nl/assets/furniture-kit",
            "select": ["bed*", "bench*", "bookcase*", "chair*", "desk*", "kitchen*", "lamp*", "loungeSofa*",
                       "plant*", "table*", "computer*", "television*", "bathroom*", "rug*", "coatRack*"],
            "tags": ["furniture", "hotel", "office", "home"], "use_cases": ["hotel room and lobby", "office and real-estate interiors"],
        },
        "food-kit": {
            "url": "https://kenney.nl/media/pages/assets/food-kit/83086fa91c-1719418518/kenney_food-kit.zip",
            "page": "https://kenney.nl/assets/food-kit",
            "select": ["*"],
            "tags": ["food", "restaurant", "kitchen"], "use_cases": ["restaurant menus and empty states", "ordering flows"],
        },
        "mini-market": {
            "url": "https://kenney.nl/media/pages/assets/mini-market/463f38da51-1729865423/kenney_mini-market.zip",
            "page": "https://kenney.nl/assets/mini-market",
            "select": ["*"],
            "tags": ["retail", "shop", "ecommerce"], "use_cases": ["storefront and checkout scenes"],
        },
    },
    "quaternius": {},  # filled in when the manual zips are chosen; see README.md
    "kaykit": {},
}
LICENCE_NAMES = re.compile(r"(^|/)(licen[cs]e[^/]*|readme[^/]*)\.(txt|md)$", re.I)
IMAGE_EXT = {".png", ".jpg", ".jpeg", ".webp"}
CC0 = re.compile(r"CC0|Creative Commons Zero|publicdomain/zero", re.I)


def pick_glbs(zf: zipfile.ZipFile, select: list[str]) -> dict[str, str]:
    """member name → output file stem, for GLBs whose stem matches any select pattern."""
    out: dict[str, str] = {}
    for name in zf.namelist():
        if not name.lower().endswith(".glb") or "__MACOSX" in name:
            continue
        stem = Path(name).stem
        if any(fnmatch.fnmatch(stem, pat) for pat in select):
            kebab = re.sub(r"(?<=[a-z0-9])(?=[A-Z])", "-", stem).replace("_", "-").replace(" ", "-").lower()
            out.setdefault(name, kebab)
    return out


def licence_text(zf: zipfile.ZipFile) -> str:
    for name in zf.namelist():
        if LICENCE_NAMES.search(name):
            text = zf.read(name).decode("utf-8", "replace")
            if CC0.search(text):
                return text
    raise RuntimeError("no licence file stating CC0 in the pack — refusing to vendor")


def ingest(vendor: str, pack: str, spec: dict, from_zip: Path | None, list_only: bool) -> None:
    folder = ASSETS / "3d/models/stylized" / vendor / pack
    archive = folder / ORIGINALS / f"{pack}.zip"
    if from_zip:
        archive.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(from_zip, archive)
        record_original(archive, "", source=vendor.title(), source_url=spec["page"], license="CC0-1.0")
        _mark_manual(archive)
    elif spec.get("url"):
        download(spec["url"], archive)
        record_original(archive, spec["url"], source=vendor.title(), source_url=spec["page"], license="CC0-1.0")
    elif not archive.exists():
        raise SystemExit(f"{vendor}/{pack}: no stable URL; download it from {spec['page']} and pass --from <zip>")

    with zipfile.ZipFile(archive) as zf:
        if list_only:
            print("\n".join(sorted(Path(n).stem for n in zf.namelist() if n.lower().endswith(".glb"))))
            return
        text = licence_text(zf)
        chosen = pick_glbs(zf, spec["select"])
        if not chosen:
            raise RuntimeError(f"{vendor}/{pack}: select patterns matched no GLB")
        previews = [n for n in zf.namelist() if Path(n).name.lower() in {"preview.png", "preview.jpg"}]
        with tempfile.TemporaryDirectory() as tmp:
            # GLBs may reference sibling images (Kenney: Textures/colormap.png); copy every image
            # under each GLB's directory so the optimiser can embed it.
            for d in {str(Path(m).parent) for m in chosen}:
                prefix = "" if d == "." else d + "/"
                for name in zf.namelist():
                    rel = name[len(prefix):]
                    if name.startswith(prefix) and Path(rel).suffix.lower() in IMAGE_EXT and ".." not in Path(rel).parts:
                        dest = Path(tmp) / rel
                        dest.parent.mkdir(parents=True, exist_ok=True)
                        dest.write_bytes(zf.read(name))
            per_file: dict[str, dict] = {}
            for member, stem in sorted(chosen.items(), key=lambda kv: kv[1]):
                src = Path(tmp) / f"{stem}.glb"
                src.write_bytes(zf.read(member))
                out = folder / f"{stem}.glb"
                result = __import__("json").loads(node("optimize-gltf.mjs", str(src), str(out),
                                                       "--texture", "256", "--budget", str(PROP_BUDGET)))
                per_file[out.name] = {"budget": "prop" if result["ok"] else
                                      "hero" if result["bytes"] <= HERO_BUDGET else "over-budget"}
            if previews:
                img = Path(tmp) / "preview.png"
                img.write_bytes(zf.read(previews[0]))
                node("optimize-raster.mjs", str(img), str(folder), "preview", "--sizes", "512", "--formats", "webp")

    (folder / "LICENSE.txt").write_text(text, encoding="utf-8")
    (folder / "README.md").write_text(
        f"# {pack}\n\n{len(chosen)} optimised GLBs from {vendor.title()}'s {pack} ({spec['page']}), CC0.\n"
        f"Meshopt-compressed with WebP textures: load with three.js `GLTFLoader` + `MeshoptDecoder`.\n"
        f"Restore the full pack: `python3 -I tools/assets/fetch-assets.py --restore {pack}`.\n", encoding="utf-8")
    write_folder_manifest(folder, {
        "source": vendor.title(), "source_url": spec["page"], "license": "CC0-1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/", "retrieved": TODAY,
        "attribution_required": False, "attribution_text": None,
        "tags": ["3d", "model", "glb", "stylized", "low-poly", *spec["tags"]], "use_cases": spec["use_cases"],
    }, per_file)
    over = [k for k, v in per_file.items() if v["budget"] != "prop"]
    print(f"{vendor}/{pack}: {len(chosen)} models{'; over prop budget: ' + ', '.join(over) if over else ''}")


def _mark_manual(archive: Path) -> None:
    import json
    from assetlib import GLOBAL_MANIFEST
    data = load_global()
    rel = archive.relative_to(KIT).as_posix()
    for f in data["files"]:
        if f["dest"] == rel:
            f["manual"] = True
            f["sha256"] = sha256(archive)
    GLOBAL_MANIFEST.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("vendor", choices=sorted(PACKS))
    ap.add_argument("pack", nargs="?")
    ap.add_argument("--from", dest="from_zip", type=Path)
    ap.add_argument("--list", action="store_true")
    args = ap.parse_args()
    packs = PACKS[args.vendor]
    names = [args.pack] if args.pack else list(packs)
    for name in names:
        if name not in packs:
            raise SystemExit(f"unknown pack {args.vendor}/{name}; known: {', '.join(packs) or 'none yet'}")
        spec = packs[name]
        if not args.pack and not spec.get("url"):
            print(f"skip {args.vendor}/{name}: manual zip needed (--from)")
            continue
        ingest(args.vendor, name, spec, args.from_zip, args.list)
    return 0


if __name__ == "__main__":
    sys.exit(main())
