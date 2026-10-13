#!/usr/bin/env python3
"""Ingest 3dicons (realvjy, CC0) renders into assets/icons-3d/3dicons/.

    python3 -I tools/assets/ingest_3dicons.py

The icon list comes from 3dicons.co/sitemap.xml and the renders from the site's public preview
storage at the largest public size (400 px, "dynamic" camera angle, clay + color styles). The 2400 px
PNG/Blender sources are only in the "Download all" Gumroad zip, so they stay out of the kit. Brand
logos (trademarks) and seasonal themes are excluded.
"""
from __future__ import annotations

import json
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from assetlib import (ASSETS, CC0_LEGALCODE_URL, ORIGINALS, TODAY, USER_AGENT, download, node,  # noqa: E402
                      record_original, write_folder_manifest, write_licence)

SITEMAP = "https://3dicons.co/sitemap.xml"
STORAGE = "https://bvconuycpdvgzbvbkijl.supabase.co/storage/v1/object/public/sizes"
STYLES = ("clay", "color")
ANGLE = "dynamic"
WANT = """
calender credit-card pound file-fav back wifi star folder map-pin picture notify-heart heart call-only tick
mobile gift-box leaf link girl megaphone music plus folder-new money-bag medal gift umbrella dollar lock trophy
target chart thumb-up cube eyedropper lab camera message computer yuan chess notebook brush money crown flash
file-text pencil chat fire toggle rocket ok key calendar file-new wallet setting cup sun sphere color-palette
tea-cup battery play rupee call-out call-in mail location bookmark backward clock hash forward boy moon puzzle
takeway-cup file trash-can pin ribbon video-cam bell folder-fav 3d-coin headphone shield painting-brush
call-ringing next copy euro call-end thumb-down calculator bulb call-missed locker scissor flag bucket
chat-bubble chat-text glass text bag travel roll-brush painting-kit pause mic tools at ball gym circle
""".split()
RENAME = {"calender": "calendar-alt", "takeway-cup": "takeaway-cup", "ok": "ok-hand"}


def ingest() -> None:
    folder = ASSETS / "icons-3d/3dicons"
    req = urllib.request.Request(SITEMAP, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=60) as r:
        slugs = re.findall(r"/icons/([a-z0-9]+-[a-z0-9-]+)", r.read().decode())
    first: dict[str, str] = {}
    for slug in slugs:  # duplicates exist per name; keep the first id
        first.setdefault(slug.split("-", 1)[1], slug)
    missing = [w for w in WANT if w not in first]
    if missing:
        raise SystemExit(f"not in sitemap: {missing}")
    per_file: dict[str, dict] = {}
    skipped: list[str] = []
    for name in WANT:
        slug = first[name]
        kit = RENAME.get(name, name)
        srcs = {}
        try:  # take an icon only when every style exists, so sets stay paired
            for style in STYLES:
                url = f"{STORAGE}/{slug}/{ANGLE}/400/{style}.webp"
                srcs[style] = (url, download(url, folder / ORIGINALS / f"{kit}-{style}-400.webp"))
        except urllib.error.HTTPError:
            skipped.append(name)
            continue
        for style, (url, src) in srcs.items():
            record_original(src, url, source="3dicons", source_url=f"https://3dicons.co/icons/{slug}", license="CC0-1.0")
            out = json.loads(node("optimize-raster.mjs", str(src), str(folder), f"{kit}-{style}",
                                  "--sizes", "128,256", "--formats", "avif,webp", "--quality", "70"))
            for f in out["files"]:
                per_file[f] = {"icon": name, "style": style, "angle": ANGLE,
                               "source_url": f"https://3dicons.co/icons/{slug}", "thumbhash": out["thumbhash"]}
    write_licence(folder, CC0_LEGALCODE_URL,
                  "3dicons by Vijay Verma (https://3dicons.co), CC0 1.0 per the 3dicons.co FAQ and the\n"
                  f"realvjy/3dicons repository. Retrieved {TODAY} from the site's public 400 px previews.")
    (folder / "README.md").write_text(
        f"# 3dicons\n\n{len(WANT) - len(skipped)} icons × {len(STYLES)} styles (`clay` = matte single tone, `color` = full colour), "
        f"{ANGLE} camera angle, as `<name>-<style>-{{128,256}}.{{avif,webp}}`. CC0.\n\n"
        "- Clay suits calm admin and portal UIs; colour suits consumer apps and marketing.\n"
        "- Brand logos and seasonal (Halloween/Christmas) icons were left out on purpose.\n"
        "- Larger renders (2400 px) and Blender sources: the \"Download all\" zip on 3dicons.co, ingested by hand if needed.\n",
        encoding="utf-8")
    write_folder_manifest(folder, {
        "source": "3dicons (Vijay Verma)", "source_url": "https://3dicons.co", "license": "CC0-1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/", "retrieved": TODAY,
        "attribution_required": False, "attribution_text": None,
        "tags": ["3d", "icons", "clay", "color"], "use_cases": ["empty states", "onboarding", "feature highlights", "marketing"],
    }, per_file)
    print(f"3dicons: {len(WANT) - len(skipped)} icons × {len(STYLES)} styles; skipped (no 400 px render): {skipped}")


if __name__ == "__main__":
    ingest()
