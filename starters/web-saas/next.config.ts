import fs from "node:fs"
import path from "node:path"

import type { NextConfig } from "next"

import pkg from "./package.json" with { type: "json" }

const root = import.meta.dirname

// In the kit repo src/kit is a symlink to ../../components/web. Bundlers resolve it to its real path, so the
// kit's bare imports (react, clsx, …) would be looked up from the kit folder. Pin every dependency of this
// app to its own node_modules and widen the root so tokens/fonts outside the app can be imported.
// After scripts/vendor-kit.sh src/kit is a real directory and none of this applies.
const linked = fs.lstatSync(path.join(root, "src/kit")).isSymbolicLink()

// Turbopack alias targets are relative to the app directory.
const alias = Object.fromEntries(
  Object.keys(pkg.dependencies).flatMap((d) => [
    [d, `./node_modules/${d}`],
    [`${d}/*`, `./node_modules/${d}/*`],
  ]),
)

const config: NextConfig = {
  poweredByHeader: false,
  turbopack: linked ? { root: path.resolve(root, "../.."), resolveAlias: alias } : {},
}

export default config
