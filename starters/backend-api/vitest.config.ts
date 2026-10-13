import swc from "unplugin-swc"
import { defineConfig } from "vitest/config"

// SWC emits decorator metadata, which Nest's DI needs (esbuild does not).
// preserveSymlinks: kit modules are symlinked into src/modules and must resolve packages from here.
const shared = { plugins: [swc.vite({ module: { type: "es6" } })], resolve: { preserveSymlinks: true } }

export default defineConfig({
  ...shared,
  test: {
    projects: [
      { ...shared, test: { name: "unit", include: ["src/**/*.spec.ts"], environment: "node" } },
      {
        ...shared,
        test: {
          name: "e2e",
          include: ["test/**/*.e2e.ts"],
          environment: "node",
          setupFiles: ["test/setup-env.ts"],
          testTimeout: 30_000,
          hookTimeout: 60_000,
          fileParallelism: false,
        },
      },
    ],
  },
})
