#!/usr/bin/env python3
"""Restore and verify kit assets.

    python3 -I tools/assets/fetch-assets.py --restore          # download missing git-ignored originals
    python3 -I tools/assets/fetch-assets.py --restore hdri     # only dests containing "hdri"
    python3 -I tools/assets/fetch-assets.py --verify           # hash committed files + present originals

Originals are pinned in assets/ASSET-MANIFEST.json; committed files in each folder's
manifest.json. Sources without a stable URL (Gumroad zips) carry "manual": true and are
skipped by --restore. Re-run that source's ingest script with --from <zip> instead.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from assetlib import ASSETS, KIT, download, load_global, sha256  # noqa: E402


def restore(filters: list[str]) -> int:
    failed = 0
    for f in load_global()["files"]:
        if filters and not any(x in f["dest"] for x in filters):
            continue
        dest = KIT / f["dest"]
        if f.get("manual"):
            if not dest.exists():
                print(f"MANUAL {f['dest']}: download from {f['source_url']}, then run its ingest script with --from")
            continue
        try:
            download(f["url"], dest, expect_sha256=f["sha256"])
            print(f"ok     {f['dest']}")
        except (OSError, ValueError) as exc:
            failed += 1
            print(f"FAIL   {f['dest']}: {exc}", file=sys.stderr)
    return failed


def verify() -> int:
    failed = checked = 0
    for f in load_global()["files"]:
        dest = KIT / f["dest"]
        if dest.exists():
            checked += 1
            if sha256(dest) != f["sha256"]:
                failed += 1
                print(f"FAIL original {f['dest']}: sha256 mismatch", file=sys.stderr)
    for manifest in sorted(ASSETS.rglob("manifest.json")):
        data = json.loads(manifest.read_text(encoding="utf-8"))
        for entry in data.get("files", []):
            if "sha256" not in entry:
                continue
            p = manifest.parent / entry["path"]
            checked += 1
            if not p.exists():
                failed += 1
                print(f"FAIL missing {p.relative_to(KIT)}", file=sys.stderr)
            elif sha256(p) != entry["sha256"]:
                failed += 1
                print(f"FAIL sha256 {p.relative_to(KIT)}", file=sys.stderr)
    print(f"verify: {checked} files checked, {failed} failure(s)")
    return failed


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--restore", action="store_true")
    ap.add_argument("--verify", action="store_true")
    ap.add_argument("filters", nargs="*")
    args = ap.parse_args()
    if not (args.restore or args.verify):
        ap.error("pass --restore and/or --verify")
    failed = restore(args.filters) if args.restore else 0
    failed += verify() if args.verify else 0
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
