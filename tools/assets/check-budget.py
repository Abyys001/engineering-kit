#!/usr/bin/env python3
"""Report committed asset sizes against the kit budgets; exit 1 on any violation.

    python3 -I tools/assets/check-budget.py

Budgets: prop GLB ≤ 300 kB unless its manifest marks it "hero" (≤ 1.5 MiB); committed
HDRI ≤ 1.5 MiB; all committed files under assets/3d + assets/icons-3d ≤ TOTAL_BUDGET.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from assetlib import ASSETS, KIT, ORIGINALS  # noqa: E402

PROP = 300_000
HERO = 1_572_864
HDRI = 1_572_864
TOTAL_BUDGET = 60 * 1024 * 1024
ROOTS = ("3d", "icons-3d", "illustrations/people", "illustrations/flat")


def main() -> int:
    problems: list[str] = []
    total = 0
    for root in ROOTS:
        base = ASSETS / root
        if not base.exists():
            continue
        budgets: dict[Path, str] = {}
        for m in base.rglob("manifest.json"):
            if ORIGINALS in m.parts:
                continue
            for f in json.loads(m.read_text(encoding="utf-8")).get("files", []):
                budgets[m.parent / f["path"]] = f.get("budget", "prop")
        for p in base.rglob("*"):
            if not p.is_file() or ORIGINALS in p.relative_to(base).parts:
                continue
            size = p.stat().st_size
            total += size
            rel = p.relative_to(KIT)
            if p.suffix == ".glb":
                limit = HERO if budgets.get(p) == "hero" else PROP
                if size > limit:
                    problems.append(f"{rel}: {size:,} B > {budgets.get(p, 'prop')} budget {limit:,} B")
            elif p.suffix in {".hdr", ".exr"} and size > HDRI:
                problems.append(f"{rel}: {size:,} B > HDRI budget {HDRI:,} B")
    for p in problems:
        print(f"OVER {p}", file=sys.stderr)
    print(f"budget: {total / 1048576:.1f} MiB committed of {TOTAL_BUDGET / 1048576:.0f} MiB, {len(problems)} violation(s)")
    if total > TOTAL_BUDGET:
        print("OVER total budget", file=sys.stderr)
        return 1
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
