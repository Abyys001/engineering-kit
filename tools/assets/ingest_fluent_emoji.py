#!/usr/bin/env python3
"""Ingest Microsoft Fluent Emoji "3D" renders (MIT) into assets/icons-3d/fluent-emoji/.

    python3 -I tools/assets/ingest_fluent_emoji.py

Files come from raw.githubusercontent.com at a pinned commit. Skin-tone emoji use the
"Default" (neutral yellow) variant. Flags and Microsoft product marks are never taken.
"""
from __future__ import annotations

import json
import re
import sys
import urllib.parse
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from assetlib import ASSETS, ORIGINALS, TODAY, download, get_json, node, record_original, write_folder_manifest, write_licence  # noqa: E402

REPO = "microsoft/fluentui-emoji"
COMMIT = "1ffb34c752ecf5d402f04cfb4b392c77f57c54bc"
RAW = f"https://raw.githubusercontent.com/{REPO}/{COMMIT}/"

# use → emoji folder names. The use group becomes a tag in the manifest.
EMOJI = {
    "feedback": ["Check mark button", "Cross mark", "Warning", "No entry", "Prohibited", "Stop sign", "Sparkles",
                 "Party popper", "Confetti ball", "Trophy", "Hundred points", "Star", "Fire", "Red heart",
                 "Thumbs up", "Thumbs down", "Clapping hands", "Raising hands", "Partying face", "Thinking face",
                 "Face with monocle", "Exploding head", "Sleeping face", "Hugging face", "Star-struck"],
    "empty-states": ["Magnifying glass tilted left", "Inbox tray", "Outbox tray", "Open mailbox with lowered flag",
                     "File folder", "Card index dividers", "Clipboard", "Memo", "Spiral notepad", "Ghost",
                     "Seedling", "Potted plant", "Hourglass not done", "Construction", "Puzzle piece",
                     "Package", "Shopping cart", "Calendar", "Bell with slash", "Speech balloon", "Thought balloon"],
    "onboarding": ["Waving hand", "Rocket", "Light bulb", "Bullseye", "Compass", "Key", "Locked with key", "Shield",
                   "Gear", "Hammer and wrench", "Handshake", "Robot", "Brain", "Graduation cap", "Books",
                   "Wrapped gift", "Megaphone", "Bell", "Link", "Globe with meridians"],
    "domain": ["Bank", "Credit card", "Money bag", "Coin", "Receipt", "Chart increasing", "Chart decreasing",
               "Bar chart", "Delivery truck", "Articulated lorry", "Hospital", "Stethoscope", "Pill", "Hotel",
               "Bellhop bell", "Fork and knife with plate", "Hot beverage", "Office building", "House with garden",
               "Factory", "School", "Ticket", "Identification card", "Laptop", "Mobile phone", "Shopping bags"],
}
EXCLUDE = re.compile(r"^flag|windows|xbox|clippy|microsoft", re.I)


def kebab(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def resolve(tree_paths: set[str], name: str) -> str:
    base = name.lower().replace(" ", "_")
    for candidate in (f"assets/{name}/3D/{base}_3d.png", f"assets/{name}/Default/3D/{base}_3d_default.png"):
        if candidate in tree_paths:
            return candidate
    raise KeyError(f"no 3D render for {name!r} at {COMMIT[:7]}")


def ingest() -> None:
    folder = ASSETS / "icons-3d/fluent-emoji"
    tree = get_json(f"https://api.github.com/repos/{REPO}/git/trees/{COMMIT}?recursive=1")
    paths = {t["path"] for t in tree["tree"]}
    per_file: dict[str, dict] = {}
    for group, names in EMOJI.items():
        for name in names:
            if EXCLUDE.search(name):
                raise ValueError(f"{name} is excluded (flag or product mark)")
            rel = resolve(paths, name)
            url = RAW + urllib.parse.quote(rel)
            slug = kebab(name)
            png = download(url, folder / ORIGINALS / f"{slug}.png")
            record_original(png, url, source="Microsoft Fluent Emoji",
                            source_url=f"https://github.com/{REPO}/tree/{COMMIT}/{urllib.parse.quote(rel.rsplit('/3D/', 1)[0])}",
                            license="MIT")
            out = json.loads(node("optimize-raster.mjs", str(png), str(folder), slug,
                                  "--sizes", "128,256", "--formats", "avif,webp", "--quality", "75"))
            for f in out["files"]:
                per_file[f] = {"emoji": name, "use": group, "thumbhash": out["thumbhash"]}
    write_licence(folder, RAW + "LICENSE",
                  f"Microsoft Fluent Emoji 3D renders, {REPO} @ {COMMIT}.\n"
                  f"Retrieved {TODAY}. Resized to 128/256 px AVIF + WebP; MIT notice kept below.\n"
                  "The upstream README states no exclusions; this kit additionally takes no flags or\n"
                  "Microsoft product marks.")
    (folder / "README.md").write_text(
        "# Fluent Emoji (3D)\n\n"
        f"{sum(map(len, EMOJI.values()))} emoji from Microsoft Fluent Emoji (MIT), grouped by use in `manifest.json`: "
        f"{', '.join(EMOJI)}.\nFiles: `<name>-{{128,256}}.{{avif,webp}}`. Use `<picture>` with AVIF first; keep the "
        "emoji decorative (`alt=\"\"`) unless it is the only carrier of meaning.\nKeep `LICENSE.txt` with any copy.\n",
        encoding="utf-8")
    write_folder_manifest(folder, {
        "source": "Microsoft Fluent Emoji", "source_url": f"https://github.com/{REPO}", "commit": COMMIT,
        "license": "MIT", "license_url": f"https://github.com/{REPO}/blob/{COMMIT}/LICENSE", "retrieved": TODAY,
        "attribution_required": True, "attribution_text": "Fluent Emoji © Microsoft Corporation, MIT License",
        "tags": ["3d", "emoji", "icons", "fluent"],
        "use_cases": ["feedback and success states", "empty states", "onboarding", "reactions"],
    }, per_file)
    print(f"fluent-emoji: {len(per_file) // 4} emoji")


if __name__ == "__main__":
    ingest()
