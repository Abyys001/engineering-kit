#!/usr/bin/env bash
# Turn this starter into a standalone project: replace the symlinks to the kit's backend/* modules
# (src/modules/*) with real copies, so the project no longer depends on the kit checkout.
# Run once, right after copying the starter into a new repository.
set -euo pipefail
cd "$(dirname "$0")/.."
for link in src/modules/*; do
  [ -L "$link" ] || continue
  target="$(readlink -f "$link")"
  rm "$link"
  cp -R "$target" "$link"
  echo "vendored $(basename "$link") ← ${target#"$HOME"/}"
done
echo "Done. Kit modules are now project code: adapt them here, never in the kit (kit README, 'Promoting code')."
