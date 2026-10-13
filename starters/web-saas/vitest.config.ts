import { fileURLToPath } from "node:url"

import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

const src = (p: string) => fileURLToPath(new URL(`./src/${p}`, import.meta.url))
const kit = (p: string) => src(`kit/${p}`)

// Same mapping as tsconfig `paths`: the kit's `@/…` imports resolve into src/kit (a symlink into the kit repo).
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@\/components\/ui\/(.*)$/, replacement: kit("ui/$1") },
      { find: /^@\/components\/(feedback|workflow|forms|data-display|navigation)\/(.*)$/, replacement: kit("$1/$2") },
      { find: /^@\/lib\/utils$/, replacement: kit("ui/lib/utils.ts") },
      { find: /^@\/lib\/xfam-status$/, replacement: kit("lib/xfam-status.ts") },
      { find: /^@\/hooks\/use-in-view$/, replacement: kit("motion/use-in-view.ts") },
      { find: /^@\/hooks\/(.*)$/, replacement: kit("ui/hooks/$1") },
      { find: /^~\/(.*)$/, replacement: src("$1") },
    ],
    // Kit files are reached through the symlink; keep their bare imports resolving from this app's node_modules.
    preserveSymlinks: true,
    dedupe: ["react", "react-dom"],
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    exclude: ["node_modules", "src/kit/**"],
    env: { NEXT_PUBLIC_API_URL: "http://api.test" },
  },
})
