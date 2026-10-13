import { existsSync, realpathSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import { ISO_LAYOUTS } from "./iso-layouts"
import { HDRI_PRESETS, resolveAsset, resolveEnvironment } from "./presets"

// This file is reached through the showcase's src/kit symlink; resolve the kit's assets/ from the real path.
const here = dirname(realpathSync(fileURLToPath(import.meta.url)))
const kitAssets = (p: string) => join(here, "../../../assets", p)

describe("resolveAsset", () => {
  it("joins relative paths onto the asset base", () => {
    expect(resolveAsset("3d/x.glb")).toBe("/3d/x.glb")
    expect(resolveAsset("3d/x.glb", "/kit")).toBe("/kit/3d/x.glb")
    expect(resolveAsset("3d/x.glb", "https://cdn.example.com/a/")).toBe("https://cdn.example.com/a/3d/x.glb")
  })

  it("leaves absolute URLs alone", () => {
    expect(resolveAsset("/models/x.glb", "/kit")).toBe("/models/x.glb")
    expect(resolveAsset("https://x.test/y.glb")).toBe("https://x.test/y.glb")
  })
})

describe("resolveEnvironment", () => {
  it("maps presets to kit HDRIs and passes URLs through", () => {
    expect(resolveEnvironment("studio")).toBe(`/${HDRI_PRESETS.studio}`)
    expect(resolveEnvironment("/custom.hdr")).toBe("/custom.hdr")
  })
})

describe("kit files referenced by presets and layouts exist", () => {
  it.each(Object.entries(HDRI_PRESETS))("HDRI preset %s", (_, path) => {
    expect(existsSync(kitAssets(path))).toBe(true)
  })

  it.each(Object.values(ISO_LAYOUTS).flatMap((l) => l.items.map((i) => [l.id, i.src])))("%s → %s", (_, src) => {
    expect(existsSync(kitAssets(src))).toBe(true)
  })
})
