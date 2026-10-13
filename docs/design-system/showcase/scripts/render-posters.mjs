// Pre-render kit 3D assets to images (Tier C): posters for ModelViewer/IsoScene and turntable
// frame sequences for Flutter, which ships images instead of a 3D runtime.
//   node scripts/render-posters.mjs            # everything in TARGETS
//   node scripts/render-posters.mjs laptop     # names containing "laptop"
// Output: assets/3d/renders/{posters,scenes,sequences}/ + manifest.json (kit-original renders of CC0 models).
import { execFileSync } from "node:child_process"
import { mkdtempSync, mkdirSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { chromium } from "@playwright/test"
import { createServer } from "vite"

const here = dirname(fileURLToPath(import.meta.url))
const kit = join(here, "../../../..")
const out = join(kit, "assets/3d/renders")
const raster = join(kit, "tools/assets/optimize-raster.mjs")

const photoreal = ["laptop", "office-desk", "stationery", "notepads", "armchair-modern", "plant-potted-a", "plant-potted-b",
  "camera", "television", "desk-lamp", "ceiling-lamp", "cardboard-box", "coffee-table", "coffee-cart", "food-croissant", "food-apple"]
const TARGETS = [
  ...photoreal.map((name) => ({ kind: "posters", name, query: { model: `3d/models/photoreal/${name}.glb` }, w: 640, h: 640 })),
  ...[["kenney/car-kit/truck", "truck"], ["kenney/car-kit/delivery", "delivery-van"], ["kenney/mini-market/shopping-cart", "shopping-cart"],
    ["kenney/furniture-kit/bed-double", "bed-double"], ["quaternius/sushi-restaurant/panda", "panda"]].map(([path, name]) => ({
    kind: "posters", name, query: { model: `3d/models/stylized/${path}.glb`, env: "daylight" }, w: 640, h: 640,
  })),
  ...["logistics-yard", "hotel-lobby", "retail-store"].map((layout) => ({ kind: "scenes", name: layout, query: { layout }, w: 1200, h: 900 })),
]
// Turntables for Flutter HeroArtwork/AnimatedIllustration: 24 frames, one full turn.
const SEQUENCES = ["laptop", "plant-potted-b", "coffee-cart"]
const FRAMES = 24

const filter = process.argv[2]
const server = await createServer({ root: join(here, ".."), configFile: join(here, "../vite.config.ts"), server: { port: 0 }, logLevel: "error" })
await server.listen()
const base = server.resolvedUrls.local[0]
// SwiftShader gives deterministic software WebGL in headless Chromium.
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] })
const tmp = mkdtempSync(join(tmpdir(), "kit-render-"))

async function shot(query, w, h, file) {
  const page = await browser.newPage({ viewport: { width: w, height: h } })
  const errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  await page.goto(`${base}render.html?${new URLSearchParams(query)}`)
  await page.waitForFunction(() => window.__renderReady === true, null, { timeout: 120_000 }).catch(() => {
    throw new Error(`render timed out for ${JSON.stringify(query)}: ${errors.join("; ")}`)
  })
  await page.locator("canvas").screenshot({ path: file, omitBackground: true })
  await page.close()
}

function encode(png, dir, name, sizes, formats) {
  mkdirSync(dir, { recursive: true })
  execFileSync("node", [raster, png, dir, name, "--sizes", sizes, "--formats", formats, "--quality", "72"], { cwd: dirname(raster) })
}

try {
  for (const t of TARGETS) {
    if (filter && !t.name.includes(filter)) continue
    const png = join(tmp, `${t.name}.png`)
    await shot(t.query, t.w, t.h, png)
    encode(png, join(out, t.kind), t.name, t.kind === "scenes" ? "600,1200" : "320,640", "avif,webp")
    console.log(`rendered ${t.kind}/${t.name}`)
  }
  for (const name of SEQUENCES) {
    if (filter && !name.includes(filter)) continue
    for (let f = 0; f < FRAMES; f++) {
      const png = join(tmp, `${name}-${f}.png`)
      await shot({ model: `3d/models/photoreal/${name}.glb`, yaw: String((f / FRAMES) * Math.PI * 2), pitch: "0.18" }, 384, 384, png)
      encode(png, join(out, "sequences", name), `frame-${String(f).padStart(2, "0")}`, "256", "webp")
    }
    console.log(`rendered sequence ${name} (${FRAMES} frames)`)
  }
} finally {
  await browser.close()
  await server.close()
  rmSync(tmp, { recursive: true, force: true })
}
