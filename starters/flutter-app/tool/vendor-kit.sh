#!/usr/bin/env bash
# Copies kit_ui into ./packages/kit_ui and points pubspec.yaml at it, so the app
# no longer depends on the engineering-kit checkout (use before moving the app out of the kit).
#   tool/vendor-kit.sh [path/to/engineering-kit/components/flutter]
set -euo pipefail
cd "$(dirname "$0")/.."

src="${1:-../../components/flutter}"
dest="packages/kit_ui"
[ -f "$src/pubspec.yaml" ] || { echo "kit_ui not found at $src" >&2; exit 1; }

rm -rf "$dest"
mkdir -p "$dest"
# Package source only: no build output, tooling caches or tests-of-the-kit lockfile.
rsync -a --exclude '.dart_tool' --exclude 'build' --exclude 'pubspec.lock' "$src"/ "$dest"/

# `path: ../../components/flutter` -> `path: packages/kit_ui`
sed -i -E 's#^(\s+path:\s*)\.\./\.\./components/flutter\s*$#\1packages/kit_ui#' pubspec.yaml
grep -q 'packages/kit_ui' pubspec.yaml || { echo "pubspec.yaml not updated" >&2; exit 1; }

flutter pub get
echo "kit_ui vendored into $dest. From now on, adapt it there; do not edit the kit copy."
