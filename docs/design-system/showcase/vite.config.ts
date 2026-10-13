/// <reference types="vitest/config" />
import { fileURLToPath } from "node:url"

import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const kit = (p: string) => fileURLToPath(new URL(`../../../${p}`, import.meta.url))
// src/kit → components/web (symlink). Kit files are reached through it with preserveSymlinks so their
// bare imports (react, clsx, three…) resolve from this harness's node_modules.
const web = (p: string) => fileURLToPath(new URL(`./src/kit/${p}`, import.meta.url))

// The kit's components import through the `@/` layout a project uses (README "Use" sections);
// map each path back to where it lives in the kit. Most specific first.
export const kitAliases = [
  { find: /^@\/components\/ui\/(.*)$/, replacement: web("ui/$1") },
  { find: /^@\/components\/(.*)$/, replacement: web("$1") },
  { find: /^@\/lib\/utils$/, replacement: web("ui/lib/utils.ts") },
  { find: /^@\/lib\/(.*)$/, replacement: web("lib/$1") },
  { find: /^@\/hooks\/use-in-view$/, replacement: web("motion/use-in-view.ts") },
  { find: /^@\/hooks\/(.*)$/, replacement: web("ui/hooks/$1") },
  { find: /^@\/assets\/(.*)$/, replacement: kit("assets/$1") },
  { find: /^@kit-assets\/(.*)$/, replacement: kit("assets/$1") },
]

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: kitAliases, preserveSymlinks: true, dedupe: ["react", "react-dom", "three"] },
  server: { fs: { allow: [kit("")] } },
  // Kit assets (models, HDRIs, icons) are served from the kit's own assets/ folder.
  publicDir: kit("assets"),
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: { input: { main: fileURLToPath(new URL("./index.html", import.meta.url)), render: fileURLToPath(new URL("./render.html", import.meta.url)) } },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
})
