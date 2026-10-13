import { mkdirSync } from "node:fs"

import { expect, test } from "@playwright/test"

import presets from "../../../../tokens/dist/themes/presets.json" with { type: "json" }

// Screens for side-by-side comparison live in screens/ (committed); the visual snapshots guard regressions.
mkdirSync("screens", { recursive: true })

for (const preset of presets.presets) {
  test(`preset ${preset.id}: renders, scoped tokens apply, no errors`, async ({ page }) => {
    const errors: string[] = []
    page.on("pageerror", (e) => errors.push(e.message))
    await page.setViewportSize({ width: 1440, height: 1100 })
    await page.goto(`/#/preset/${preset.id}`)
    const root = page.getByTestId("preset-root")
    await expect(root).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => [...document.images].every((i) => i.complete))

    // The preset's tokens, not the base ones, reach the page.
    const mode = preset["default-mode"] === "dark" ? "dark" : "light"
    const bg = await root.evaluate((el) => getComputedStyle(el).backgroundColor)
    const hex = preset.colors[mode].bg
    const rgb = `rgb(${parseInt(hex.slice(1, 3), 16)}, ${parseInt(hex.slice(3, 5), 16)}, ${parseInt(hex.slice(5, 7), 16)})`
    expect(bg).toBe(rgb)
    const radius = await page.locator("[data-slot=card]").first().evaluate((el) => getComputedStyle(el).borderTopLeftRadius)
    expect(radius).not.toBe("0px")

    await page.screenshot({ path: `screens/${preset.id}-${mode}.png`, fullPage: true })
    await root.locator("header button").click()
    await page.screenshot({ path: `screens/${preset.id}-${mode === "dark" ? "light" : "dark"}.png`, fullPage: true })
    expect(errors).toEqual([])
  })
}
