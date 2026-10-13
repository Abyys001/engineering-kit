#!/usr/bin/env python3
"""Fail if any vendored folder under assets/, fonts/ or components/ has no
licence evidence, or declares a licence outside the allow-list.

A folder passes when it has either:
  - a manifest.json whose "license" (and every files[].license) is allowed, plus
    a LICENSE* file next to it unless the licence is kit-original; or
  - a licence file (LICENSE*, LICENCE*, OFL.txt, LICENSES.md) in itself or an
    ancestor inside its area, or a catalog.json item covering it, with every
    covering catalog licence allowed.

    python3 tools/license-audit.py        # exit 1 on any failure
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ALLOWED = {"MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "CC0-1.0", "OFL-1.1", "LicenseRef-kit-original"}
ALIASES = {"kit-original": "LicenseRef-kit-original", "same as kit": "LicenseRef-kit-original",
           "OFL 1.1": "OFL-1.1", "SIL OFL 1.1": "OFL-1.1", "CC0": "CC0-1.0"}
# kit-original = the kit's own MIT licence (root LICENSE).
# Markers that make a licence string non-permissive even when it also names MIT etc.
DENY = re.compile(r"commons clause|\bA?GPL|\bLGPL|proprietary|CC-BY|\bNC\b|\bND\b|no redistribution", re.I)
SPDX = re.compile(r"LicenseRef-[\w.-]+|Apache-2\.0|BSD-[23]-Clause|CC0-1\.0|OFL-1\.1|\bMIT\b|\bISC\b")
LICENCE_FILE = re.compile(r"^(LICEN[CS]E.*|OFL\.txt|LICENSES\.md)$", re.I)
SKIP_DIRS = {"node_modules", ".dart_tool", "build", "dist"}


def normalise(raw: str) -> tuple[set[str], str | None]:
    """Return (spdx ids, error) for a free-text licence string."""
    text = raw.strip()
    for alias, spdx in ALIASES.items():
        if text.lower().startswith(alias.lower()):
            text = spdx + text[len(alias):]
    if DENY.search(text):
        return set(), f"non-permissive terms in {raw!r}"
    ids = set(SPDX.findall(text))
    if not ids:
        return set(), f"unrecognised licence {raw!r}"
    bad = ids - ALLOWED
    return ids, (f"not in allow-list: {', '.join(sorted(bad))}" if bad else None)


def units() -> list[Path]:
    """Folders that must each carry licence evidence."""
    out: list[Path] = []
    def dirs(p: Path) -> list[Path]:
        return sorted(d for d in p.iterdir() if d.is_dir() and d.name not in SKIP_DIRS and not d.name.startswith("."))
    for area in (ROOT / "assets", ROOT / "fonts"):
        for top in dirs(area):
            for unit in (dirs(top) if area.name == "assets" else []) or [top]:
                # A grouping folder (assets/3d/models) is audited through the packs inside it.
                nested = sorted(m.parent for m in unit.rglob("manifest.json")
                                if "originals" not in m.relative_to(unit).parts)
                out += nested if nested and not (unit / "manifest.json").exists() else [unit]
    web = ROOT / "components/web"
    out += dirs(web) if web.exists() else []
    if (ROOT / "components/flutter").exists():
        out.append(ROOT / "components/flutter")
    return out


def has_licence_file(folder: Path, stop: Path) -> bool:
    for d in [folder, *folder.parents]:
        if any(LICENCE_FILE.match(f.name) for f in d.iterdir() if f.is_file()):
            return True
        if d == stop:
            return False
    return False


def audit() -> list[str]:
    items = json.loads((ROOT / "catalog.json").read_text(encoding="utf-8"))["items"]
    errors: list[str] = []
    for folder in units():
        rel = folder.relative_to(ROOT).as_posix()
        area = ROOT / rel.split("/")[0]
        manifest = folder / "manifest.json"
        if manifest.exists():
            try:
                data = json.loads(manifest.read_text(encoding="utf-8"))
            except json.JSONDecodeError as exc:
                errors.append(f"{rel}: manifest.json is invalid JSON ({exc})")
                continue
            licences = [data.get("license", "")] + [f["license"] for f in data.get("files", []) if "license" in f]
            for lic in licences:
                ids, err = normalise(lic or "")
                if err:
                    errors.append(f"{rel}/manifest.json: {err}")
                elif ids != {"LicenseRef-kit-original"} and not has_licence_file(folder, folder):
                    errors.append(f"{rel}: manifest licence {lic!r} needs a verbatim LICENSE file in the folder")
            continue
        covering = [i for i in items if rel == i["path"].rstrip("/") or rel.startswith(i["path"].rstrip("/") + "/")
                    or i["path"].startswith(rel + "/")]
        for item in covering:
            _, err = normalise(item.get("license", ""))
            if err:
                errors.append(f"{rel}: catalog item {item['name']}: {err}")
        if not covering and not has_licence_file(folder, area):
            errors.append(f"{rel}: no LICENSE file, manifest.json, or catalog.json entry")
    return errors


def main() -> int:
    errors = audit()
    for e in errors:
        print(f"FAIL {e}", file=sys.stderr)
    print(f"license-audit: {len(units())} folders, {len(errors)} failure(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
