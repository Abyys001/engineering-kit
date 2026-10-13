#!/usr/bin/env python3
"""Ingest Open Doodles (Pablo Stanley, CC0) SVGs into assets/illustrations/people/doodles/.

    python3 -I tools/assets/ingest_open_doodles.py

The SVG list is read from opendoodles.com (direct S3 links). Files go through svgo; their
colours become CSS custom properties so inline SVGs theme with the product.
"""
from __future__ import annotations

import re
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from assetlib import (ASSETS, CC0_LEGALCODE_URL, ORIGINALS, TODAY, USER_AGENT, download, node,  # noqa: E402
                      record_original, write_folder_manifest, write_licence)

PAGE = "https://www.opendoodles.com/"
# Off-tone for business products.
SKIP = {"bikini", "zombieing"}
# Upstream uses black ink, one pink accent and its shade; expose them as CSS custom properties.
THEME = "#000=--illustration-ink,#ff5678=--illustration-accent,#cf536d=--illustration-accent-shade"


def ingest() -> None:
    folder = ASSETS / "illustrations/people/doodles"
    req = urllib.request.Request(PAGE, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=60) as r:
        html = r.read().decode("utf-8", "replace")
    urls = sorted(set(re.findall(r"https://opendoodles\.s3[^\"']+\.svg", html)))
    per_file: dict[str, dict] = {}
    for url in urls:
        name = re.sub(r"[^a-z0-9]+", "-", Path(url).stem.lower()).strip("-")
        if name in SKIP:
            continue
        src = download(url, folder / ORIGINALS / f"{name}.svg")
        record_original(src, url, source="Open Doodles", source_url=PAGE, license="CC0-1.0")
        node("optimize-svg.mjs", str(src), str(folder / f"{name}.svg"), "--map", THEME)
        per_file[f"{name}.svg"] = {"source_url": url, "license": "CC0-1.0"}
    write_licence(folder, CC0_LEGALCODE_URL,
                  f"Open Doodles by Pablo Stanley ({PAGE}), dedicated to the public domain under CC0 1.0.\n"
                  f"Retrieved {TODAY}. Optimised with svgo; colours exposed as CSS custom properties\n"
                  "with the original colours as fallbacks.")
    (folder / "README.md").write_text(
        f"# Open Doodles\n\n{len(per_file)} hand-drawn people illustrations (CC0). Inline the SVG and set "
        "`--illustration-ink`, `--illustration-accent`, `--illustration-accent-shade` to re-palette; as `<img>` they "
        "keep the original black + pink. Good for empty states, onboarding and marketing sections with a friendly, informal tone.\n"
        "Skipped as off-tone for business products: " + ", ".join(sorted(SKIP)) + ".\n", encoding="utf-8")
    write_folder_manifest(folder, {
        "source": "Open Doodles", "source_url": PAGE, "license": "CC0-1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/", "retrieved": TODAY,
        "attribution_required": False, "attribution_text": None,
        "tags": ["illustration", "people", "svg", "hand-drawn"],
        "use_cases": ["empty states", "onboarding", "friendly marketing sections"],
    }, per_file)
    print(f"open-doodles: {len(per_file)} SVGs")


if __name__ == "__main__":
    ingest()
