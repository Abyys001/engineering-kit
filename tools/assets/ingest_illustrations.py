#!/usr/bin/env python3
"""Ingest CC0 people illustrations (Pablo Stanley's sets) into assets/illustrations/people/<set>/.

    python3 -I tools/assets/ingest_illustrations.py [doodles|peeps|humaaans-scenes ...]

Each set's SVG list is read from its official site (direct CDN links), optimised with svgo,
and its colours exposed as CSS custom properties with the original colours as fallbacks, so
inline SVGs re-palette per product while <img> use looks unchanged.
"""
from __future__ import annotations

import re
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from assetlib import (ASSETS, CC0_LEGALCODE_URL, ORIGINALS, TODAY, USER_AGENT, download, node,  # noqa: E402
                      record_original, write_folder_manifest, write_licence)

SETS = {
    "doodles": {
        "title": "Open Doodles", "page": "https://www.opendoodles.com/",
        "pattern": r"https://opendoodles\.s3[^\"']+\.svg",
        "name": lambda url: Path(url).stem,
        # Off-tone for business products.
        "skip": {"bikini", "zombieing"},
        "theme": "#000=--illustration-ink,#ff5678=--illustration-accent,#cf536d=--illustration-accent-shade",
        "blurb": "hand-drawn people in everyday poses; friendly, informal tone",
        "use_cases": ["empty states", "onboarding", "friendly marketing sections"],
    },
    "peeps": {
        "title": "Open Peeps", "page": "https://www.openpeeps.com/",
        "pattern": r"https://cdn\.prod\.website-files\.com/[^\"']+_peep-[a-z0-9-]+\.svg",
        "name": lambda url: Path(url).stem.split("_", 1)[1],
        "skip": set(),
        "theme": "#000000=--illustration-ink,#FFFFFF=--illustration-paper",
        "blurb": "ready-made hand-drawn people (standing, sitting), black ink on white",
        "use_cases": ["team and testimonial sections", "customer-portal empty states", "onboarding"],
    },
    "humaaans-scenes": {
        "title": "Humaaans (site scenes)", "page": "https://www.humaaans.com/",
        "pattern": r"https://cdn\.prod\.website-files\.com/[^\"']+_(?:hero-\d|wide-shot)\.svg",
        "name": lambda url: Path(url).stem.split("_", 1)[1],
        "skip": set(),
        "theme": None,
        "blurb": "flat colour group scenes; the full mix-and-match library is the Gumroad/Blush download",
        "use_cases": ["marketing heroes", "about/team pages"],
    },
}


def ingest(key: str) -> None:
    spec = SETS[key]
    folder = ASSETS / "illustrations/people" / key
    req = urllib.request.Request(spec["page"], headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=60) as r:
        html = r.read().decode("utf-8", "replace")
    urls = sorted(set(re.findall(spec["pattern"], html)))
    if not urls:
        raise RuntimeError(f"{key}: no SVGs found on {spec['page']}")
    for old in folder.glob("*.svg"):
        old.unlink()
    per_file: dict[str, dict] = {}
    for url in urls:
        name = re.sub(r"[^a-z0-9]+", "-", spec["name"](url).lower()).strip("-")
        if name in spec["skip"]:
            continue
        src = download(url, folder / ORIGINALS / f"{name}.svg")
        record_original(src, url, source=spec["title"], source_url=spec["page"], license="CC0-1.0")
        node("optimize-svg.mjs", str(src), str(folder / f"{name}.svg"), *(["--map", spec["theme"]] if spec["theme"] else []))
        per_file[f"{name}.svg"] = {"source_url": url, "license": "CC0-1.0"}
    variables = sorted({pair.split("=")[1] for pair in (spec["theme"] or "").split(",") if pair})
    write_licence(folder, CC0_LEGALCODE_URL,
                  f"{spec['title']} by Pablo Stanley ({spec['page']}), dedicated to the public domain under CC0 1.0.\n"
                  f"Retrieved {TODAY}. Optimised with svgo" + ("; colours exposed as CSS custom properties\n"
                                                              "with the original colours as fallbacks." if variables else "."))
    theming = (f"Inline the SVG and set {', '.join(f'`{v}`' for v in variables)} to re-palette; as `<img>` the original "
               "colours show.\n") if variables else "Multi-colour artwork; use as-is or pick scenes that fit the palette.\n"
    skipped = f"Skipped as off-tone for business products: {', '.join(sorted(spec['skip']))}.\n" if spec["skip"] else ""
    (folder / "README.md").write_text(f"# {spec['title']}\n\n{len(per_file)} SVGs (CC0): {spec['blurb']}.\n{theming}{skipped}",
                                      encoding="utf-8")
    write_folder_manifest(folder, {
        "source": spec["title"], "source_url": spec["page"], "license": "CC0-1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/", "retrieved": TODAY,
        "attribution_required": False, "attribution_text": None,
        "tags": ["illustration", "people", "svg", "hand-drawn" if key != "humaaans-scenes" else "flat"],
        "use_cases": spec["use_cases"], "css_variables": variables,
    }, per_file)
    print(f"{key}: {len(per_file)} SVGs")


if __name__ == "__main__":
    for key in sys.argv[1:] or list(SETS):
        if key not in SETS:
            raise SystemExit(f"unknown set {key}; known: {', '.join(SETS)}")
        ingest(key)
