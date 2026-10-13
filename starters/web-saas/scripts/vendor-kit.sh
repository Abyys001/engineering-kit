#!/usr/bin/env bash
# Make this starter self-contained once it is copied out of the kit repository.
#   KIT_ROOT=/path/to/engineering-kit scripts/vendor-kit.sh
# KIT_ROOT defaults to three levels up (the starter still inside the kit). Replaces the src/kit symlink with
# a real copy of components/web and copies the tokens, preset and fonts next to the app, then re-points the
# relative imports in src/styles/globals.css and src/app/fonts.ts.
set -euo pipefail
cd "$(dirname "$0")/.."

kit_root="${KIT_ROOT:-$(cd ../.. && pwd)}"
[ -d "$kit_root/components/web" ] || { echo "KIT_ROOT=$kit_root has no components/web" >&2; exit 1; }

rm -rf src/kit
cp -RL "$kit_root/components/web" src/kit
echo "vendored src/kit (real copy of components/web)"

mkdir -p src/styles/tokens src/fonts
cp "$kit_root/tokens/dist/xfam.css" "$kit_root/tokens/dist/xfam.tailwind.css" src/styles/tokens/
cp "$kit_root/components/web/motion/motion.css" src/styles/tokens/
cp "$kit_root/tokens/dist/themes/customer-portal.css" src/styles/tokens/
cp "$kit_root/fonts/inter/Inter-Variable-latin.woff2" "$kit_root/fonts/dm-sans/DMSans-Variable-latin.woff2" src/fonts/
cp "$kit_root/fonts/inter/OFL.txt" src/fonts/OFL-inter.txt
cp "$kit_root/fonts/dm-sans/OFL.txt" src/fonts/OFL-dm-sans.txt

sed -i 's#\.\./\.\./\.\./\.\./tokens/dist/themes/#./tokens/#; s#\.\./\.\./\.\./\.\./tokens/dist/#./tokens/#; s#\.\./\.\./\.\./\.\./components/web/motion/#./tokens/#' src/styles/globals.css
sed -i 's#\.\./\.\./\.\./\.\./fonts/[a-z-]*/#../fonts/#' src/app/fonts.ts
echo "copied tokens, preset and fonts; imports re-pointed"
echo "Done. Kit components are now project code: adapt them here, never in the kit (kit README, 'Promoting code')."
