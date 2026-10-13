#!/usr/bin/env python3
"""Generate INVENTORY.md — the full list of what the kit contains.

Built from the filesystem plus catalog.json / domains/*.json so it cannot drift
from reality. Re-run after adding anything:

    python3 tools/inventory.py           # rewrite INVENTORY.md
    python3 tools/inventory.py --check   # exit 1 if INVENTORY.md is stale
"""
from __future__ import annotations

import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "INVENTORY.md"
NON_COMPONENTS = {"index", "types"}  # barrel/type-only modules
SKIP_DIRS = {"node_modules", ".dart_tool", "build", "dist", "source", ".git", "originals", "__pycache__"}  # originals: git-ignored, restored by tools/assets
# Kit layout. Declared here because git doesn't track empty folders, so the planned slots
# must not depend on what happens to exist on this machine. Listed "planned" until filled.
SCAFFOLD_AREAS = {
    "features": ["auth", "billing", "dashboard", "file-upload", "filtering", "notifications", "pagination",
                 "search", "settings", "users"],
    "backend": ["audit-log", "authentication", "authorization", "file-storage", "jobs", "logging",
                "notifications", "permissions"],
    "mobile": ["common", "networking", "routing", "storage", "theme"],
    "ai": ["agents", "embeddings", "evaluation", "providers", "rag"],
    "patterns": ["api", "architecture", "database", "infrastructure"],
    "starters": ["ai-service", "backend-api", "flutter-app", "web-saas"],
}


def load(rel: str) -> dict:
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))


def files(path: Path) -> list[Path]:
    if not path.exists():
        return []
    return sorted(
        p for p in path.rglob("*")
        if p.is_file() and not SKIP_DIRS.intersection(p.relative_to(ROOT).parts)
    )


def subdirs(path: Path) -> list[Path]:
    if not path.exists():
        return []
    return sorted(p for p in path.iterdir() if p.is_dir() and p.name not in SKIP_DIRS and not p.name.startswith("_"))


def code(s: str) -> str:
    return f"`{s}`"


def section_promoted(cat: dict) -> list[str]:
    out = ["## Promoted items (catalog.json)", "",
           "Ready to copy into projects. Details: [`INDEX.md`](INDEX.md).", "",
           "| Name | Category | Platform | Path | Source · License |", "|---|---|---|---|---|"]
    for it in sorted(cat["items"], key=lambda i: (i["category"], i["name"])):
        plat = ", ".join(it.get("platform", []))
        out.append(f"| {it['name']} | {it['category']} | {plat} | {code(it['path'])} | {it.get('source', '')} · {it.get('license', '')} |")
    return out + [""]


def component_names(folder: Path, exts: tuple[str, ...]) -> list[str]:
    names = []
    for p in files(folder):
        if p.suffix not in exts or p.stem in NON_COMPONENTS or ".test." in p.name or p.name.endswith("_test.dart"):
            continue
        names.append(p.stem)
    return names


def section_components() -> list[str]:
    out = ["## Components", "", "### Web (React · `components/web/`)", "",
           "| Group | Count | Components |", "|---|---|---|"]
    web = ROOT / "components/web"
    for g in subdirs(web):
        names = component_names(g, (".tsx", ".ts"))
        out.append(f"| {code(g.name)} | {len(names)} | {', '.join(names)} |")
    out += ["", "### Flutter (`components/flutter/` — package `kit_ui`)", "",
            "| Group | Count | Widgets |", "|---|---|---|"]
    src = ROOT / "components/flutter/lib/src"
    for g in subdirs(src):
        names = component_names(g, (".dart",))
        out.append(f"| {code(g.name)} | {len(names)} | {', '.join(names)} |")
    return out + [""]


def section_design() -> list[str]:
    out = ["## Design system", "", "### Tokens (`tokens/`)", ""]
    out += [f"- {code(p.relative_to(ROOT).as_posix())}" for p in files(ROOT / "tokens") if p.parent == ROOT / "tokens"]
    out += ["", "### Fonts (`fonts/`)", "", "| Family | Licence | Used by |", "|---|---|---|"]
    for line in (ROOT / "fonts/README.md").read_text(encoding="utf-8").splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 5 and cells[1].startswith("`") and cells[1].endswith("/`"):
            out.append(f"| {cells[0]} | {cells[2]} | {cells[4]} |")
    out += ["", "### Assets (`assets/`)", "", "| Folder | Files |", "|---|---|"]
    for top in subdirs(ROOT / "assets"):
        for sub in subdirs(top) or [top]:
            out.append(f"| {code(sub.relative_to(ROOT).as_posix())} | {len(files(sub))} |")
    out += ["", "### Docs", ""]
    for d in ("docs/design-system", "docs/conventions", "docs/decisions", "product-builder"):
        docs = [p for p in files(ROOT / d) if p.suffix == ".md"]
        if docs:
            out.append(f"- {code(d)}: " + ", ".join(f"[{p.stem}]({p.relative_to(ROOT).as_posix()})" for p in docs))
    return out + [""]


def section_domains() -> list[str]:
    cat = load("domains/catalog.json")["domains"]
    feats = load("domains/features.json")
    by_domain: dict[str, list[str]] = {}
    for f in feats["domain_features"]:
        by_domain.setdefault(f["domain"], []).append(f["name"])
    out = ["## Domains & features (`domains/`)", "",
           f"{len(cat)} domains · {len(feats['domain_features'])} domain features · {len(feats['shared'])} shared features. "
           "Query with `tools/kb.py matrix|order`.", "",
           "### Shared (cross-domain) features", "",
           ", ".join(f"{f['name']} ({code(f['id'])})" for f in feats["shared"]), "",
           "### Per domain", "", "| Domain | Maturity | Features |", "|---|---|---|"]
    for d in sorted(cat, key=lambda d: d["id"]):
        names = by_domain.get(d["id"], [])
        out.append(f"| [{d['name']}](domains/{d['id']}/FEATURES.md) | {d.get('maturity', '')} | {len(names)}: {', '.join(names)} |")
    return out + [""]


def section_knowledge() -> list[str]:
    out = ["## Knowledge base (`knowledge/`)", "", "### Standards", "",
           "| ID | Title | Publisher |", "|---|---|---|"]
    for s in load("knowledge/standards/standards.json")["standards"]:
        out.append(f"| {code(s['id'])} | {s.get('title', '')} | {s.get('publisher', '')} |")
    out += ["", "### Other knowledge folders", "", "| Folder | Files |", "|---|---|"]
    for d in subdirs(ROOT / "knowledge"):
        if d.name != "standards":
            out.append(f"| {code(d.relative_to(ROOT).as_posix())} | {len(files(d))} |")
    return out + [""]


def section_sources(cat: dict) -> list[str]:
    out = ["## Sources — upstream repos & sites (`sources/`)", "",
           "Reference only; promote into the kit before use. Picks per need: [`sources/CURATION.md`](sources/CURATION.md).", "",
           "| Name | Category | Repo | License | Status |", "|---|---|---|---|---|"]
    listed = set()
    for s in sorted(cat["sources"], key=lambda s: (s["category"], s["name"])):
        listed.add(s["path"])
        repo = s.get("repo", "")
        link = f"[{repo}](https://github.com/{repo})" if repo.count("/") == 1 else repo
        out.append(f"| [{s.get('title', s['name'])}]({s['path']}/SOURCE.md) | {s['category']} | {link} | {s.get('license', '')} | {s.get('status', '')} |")
    for cat_dir in subdirs(ROOT / "sources"):
        for d in subdirs(cat_dir):
            rel = d.relative_to(ROOT).as_posix()
            if rel not in listed:
                out.append(f"| {d.name} | {cat_dir.name} | — | — | not in catalog.json |")
    return out + [""]


def section_scaffold() -> list[str]:
    out = ["## Scaffold areas", "", "Folders reserved by the kit layout. Empty = planned, nothing promoted yet.", "",
           "| Area | Filled | Planned (empty) |", "|---|---|---|"]
    for area, slots in SCAFFOLD_AREAS.items():
        names = sorted(set(slots) | {d.name for d in subdirs(ROOT / area) if files(d)})
        filled = [n for n in names if files(ROOT / area / n)]
        empty = [n for n in names if n not in filled]
        out.append(f"| {code(area + '/')} | {', '.join(filled) or '—'} | {', '.join(empty) or '—'} |")
    out += ["", "## Tools (`tools/`)", ""]
    out += [f"- {code(p.relative_to(ROOT).as_posix())}" for p in files(ROOT / "tools")]
    return out + [""]


def render() -> str:
    cat = load("catalog.json")
    web_count = sum(len(component_names(g, (".tsx", ".ts"))) for g in subdirs(ROOT / "components/web"))
    fl_count = sum(len(component_names(g, (".dart",))) for g in subdirs(ROOT / "components/flutter/lib/src"))
    domains = load("domains/catalog.json")["domains"]
    feats = load("domains/features.json")
    counts = Counter(s["category"] for s in cat["sources"])
    parts = [
        "# Kit inventory", "",
        "<!-- GENERATED by tools/inventory.py — do not edit by hand; re-run after adding anything. -->", "",
        "Everything the kit contains. Rules: [`README.md`](README.md) · curated detail: [`INDEX.md`](INDEX.md).", "",
        "| Area | Count |", "|---|---|",
        f"| Promoted items | {len(cat['items'])} |",
        f"| Web component modules | {web_count} |",
        f"| Flutter widget modules | {fl_count} |",
        f"| Domains / domain features / shared features | {len(domains)} / {len(feats['domain_features'])} / {len(feats['shared'])} |",
        f"| Sources (upstream repos) | {len(cat['sources'])} ({', '.join(f'{k} {v}' for k, v in sorted(counts.items()))}) |",
        f"| Fonts | {len(subdirs(ROOT / 'fonts'))} |",
        f"| Asset files | {len(files(ROOT / 'assets'))} |", "",
    ]
    for sec in (section_promoted(cat), section_components(), section_design(), section_domains(),
                section_knowledge(), section_sources(cat), section_scaffold()):
        parts += sec
    return "\n".join(parts).rstrip() + "\n"


def main() -> int:
    text = render()
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_text(encoding="utf-8") != text:
            print("INVENTORY.md is stale — run: python3 tools/inventory.py", file=sys.stderr)
            return 1
        return 0
    OUT.write_text(text, encoding="utf-8")
    print(f"wrote {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
