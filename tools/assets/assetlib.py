"""Shared helpers for the asset pipeline: pinned downloads, hashing, manifests.

Two manifests exist:
- assets/ASSET-MANIFEST.json — every git-ignored original (pinned URL + sha256),
  restored by fetch-assets.py.
- <folder>/manifest.json — every committed file in an asset folder (sha256, bytes,
  variant) plus the folder's source and licence, checked by license-audit.py.
"""
from __future__ import annotations

import hashlib
import json
import subprocess
import time
import urllib.request
from datetime import date
from pathlib import Path

KIT = Path(__file__).resolve().parents[2]
ASSETS = KIT / "assets"
TOOLS = KIT / "tools" / "assets"
GLOBAL_MANIFEST = ASSETS / "ASSET-MANIFEST.json"
USER_AGENT = "engineering-kit-asset-fetch/1.0 (+https://github.com/Abyys001/engineering-kit)"
TODAY = date.today().isoformat()
# Files that describe a folder rather than belong to it.
META_FILES = {"manifest.json", "README.md", "LICENSE.txt", "LICENSE", "LICENSE.md"}
ORIGINALS = "originals"


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def md5(path: Path) -> str:
    h = hashlib.md5()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def get_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def download(url: str, dest: Path, *, expect_md5: str | None = None, expect_sha256: str | None = None) -> Path:
    """Download to dest (atomic), verifying any expected hash. Skips if dest already verifies."""
    if dest.exists() and _verifies(dest, expect_md5, expect_sha256):
        return dest
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=120) as r, tmp.open("wb") as f:
                while chunk := r.read(1 << 20):
                    f.write(chunk)
            break
        except OSError:
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)
    if not _verifies(tmp, expect_md5, expect_sha256):
        tmp.unlink()
        raise ValueError(f"hash mismatch for {url}")
    tmp.replace(dest)
    time.sleep(0.3)  # stay polite to free hosts
    return dest


def _verifies(path: Path, expect_md5: str | None, expect_sha256: str | None) -> bool:
    if expect_sha256:
        return sha256(path) == expect_sha256
    if expect_md5:
        return md5(path) == expect_md5
    return path.exists()


def load_global() -> dict:
    if GLOBAL_MANIFEST.exists():
        return json.loads(GLOBAL_MANIFEST.read_text(encoding="utf-8"))
    return {"schema": 1,
            "note": "Git-ignored originals. Restore with: python3 -I tools/assets/fetch-assets.py --restore",
            "files": []}


def record_original(dest: Path, url: str, *, source: str, source_url: str, license: str) -> None:
    """Pin a downloaded original in ASSET-MANIFEST.json (replaces any entry for the same dest)."""
    data = load_global()
    rel = dest.relative_to(KIT).as_posix()
    data["files"] = [f for f in data["files"] if f["dest"] != rel]
    data["files"].append({"dest": rel, "url": url, "sha256": sha256(dest), "bytes": dest.stat().st_size,
                          "source": source, "source_url": source_url, "license": license, "retrieved": TODAY})
    data["files"].sort(key=lambda f: f["dest"])
    GLOBAL_MANIFEST.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def variant_of(path: Path) -> str | None:
    for token in reversed(path.stem.replace("-", "_").split("_")):
        if token in {"512", "1k", "2k", "4k"} or token.isdigit():
            return token
    return None


def write_folder_manifest(folder: Path, header: dict, per_file: dict[str, dict] | None = None) -> dict:
    """(Re)write folder/manifest.json: header fields + a files[] entry per committed file.

    Per-file extras from a previous manifest (source_url, licence, thumbhash…) are kept
    unless per_file overrides them.
    """
    path = folder / "manifest.json"
    old = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
    old_files = {f["path"]: f for f in old.get("files", [])}
    files = []
    for p in sorted(folder.rglob("*")):
        rel = p.relative_to(folder).as_posix()
        if not p.is_file() or p.name in META_FILES or ORIGINALS in p.relative_to(folder).parts or p.suffix == ".part":
            continue
        entry = {k: v for k, v in old_files.get(rel, {}).items() if k not in {"sha256", "bytes"}}
        entry.update({"path": rel, "sha256": sha256(p), "bytes": p.stat().st_size})
        if (v := variant_of(p)) and "variant" not in entry:
            entry["variant"] = v
        entry.update((per_file or {}).get(rel, {}))
        files.append(entry)
    data = {**{k: v for k, v in old.items() if k != "files"}, **header, "files": files}
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return data


def node(script: str, *args: str) -> str:
    """Run a pipeline Node script from tools/assets and return stdout."""
    out = subprocess.run(["node", str(TOOLS / script), *args], cwd=TOOLS, check=True,
                         capture_output=True, text=True)
    return out.stdout.strip()


CC0_LEGALCODE_URL = "https://creativecommons.org/publicdomain/zero/1.0/legalcode.txt"


def write_licence(folder: Path, url: str, preface: str) -> None:
    """Write LICENSE.txt: a provenance preface followed by the verbatim licence text."""
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=60) as r:
        text = r.read().decode("utf-8")
    (folder / "LICENSE.txt").write_text(preface.rstrip() + "\n\n" + "-" * 72 + "\n\n" + text, encoding="utf-8")


def _gdrive_list(folder_id: str) -> list[tuple[str, str, str]]:
    """(kind, id, title) entries of a public Drive folder, kind in {"folder", "file"}."""
    import html
    import re
    req = urllib.request.Request(f"https://drive.google.com/embeddedfolderview?id={folder_id}",
                                 headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=60) as r:
        page = r.read().decode("utf-8", "replace")
    entries = re.findall(r'href="https://drive\.google\.com/(drive/folders|file/d)/([A-Za-z0-9_-]+)[^"]*"'
                         r'.*?flip-entry-title">([^<]+)<', page, re.S)
    return [("folder" if kind == "drive/folders" else "file", fid, html.unescape(title)) for kind, fid, title in entries]


def gdrive_folder_zip(folder_id: str, include: list[str], dest: Path) -> Path:
    """Download the files of a public Google Drive folder tree that match `include` (fnmatch on the
    relative path) into a zip at dest. Titles become archive paths, so unsafe names are rejected."""
    import fnmatch
    import tempfile
    import zipfile
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp_zip = dest.with_suffix(".zip.part")
    count = 0
    with tempfile.TemporaryDirectory() as tmp, zipfile.ZipFile(tmp_zip, "w", zipfile.ZIP_DEFLATED) as zf:
        stack = [(folder_id, "")]
        while stack:
            fid, prefix = stack.pop()
            for kind, cid, title in _gdrive_list(fid):
                if "/" in title or title in {".", ".."}:
                    raise ValueError(f"unsafe Drive entry name {title!r}")
                rel = f"{prefix}{title}"
                if kind == "folder":
                    stack.append((cid, rel + "/"))
                elif any(fnmatch.fnmatch(rel, pat) for pat in include):
                    local = Path(tmp) / f"{count}.bin"
                    download(f"https://drive.usercontent.google.com/download?id={cid}&export=download&confirm=t", local)
                    zf.write(local, rel)
                    local.unlink()
                    count += 1
    if not count:
        tmp_zip.unlink()
        raise RuntimeError(f"Drive folder {folder_id}: nothing matched {include}")
    tmp_zip.replace(dest)
    return dest
