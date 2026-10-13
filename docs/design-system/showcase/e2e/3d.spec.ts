import { expect, test } from "@playwright/test"

test("3D page: posters first, canvases mount on scroll, no runtime errors", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  await page.goto("/#/3d")

  const viewer = page.getByRole("img", { name: "A vintage laptop" })
  await expect(viewer).toBeVisible()
  await expect(viewer.locator("img")).toHaveJSProperty("complete", true)
  // three.js loads lazily once the viewer is near the viewport.
  await expect(viewer.locator("canvas")).toHaveCount(1, { timeout: 60_000 })

  await page.getByRole("img", { name: "Delivery trucks in a depot yard" }).scrollIntoViewIfNeeded()
  await expect(page.getByRole("img", { name: "Delivery trucks in a depot yard" }).locator("canvas")).toHaveCount(1, { timeout: 60_000 })
  expect(errors).toEqual([])
})

test("reduced motion keeps every 3D component on its poster", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" })
  const page = await context.newPage()
  await page.goto("http://localhost:5179/#/3d")
  await page.waitForTimeout(1500)
  await expect(page.locator("canvas")).toHaveCount(0)
  await context.close()
})

test("3D icons render (visual)", async ({ page }) => {
  await page.goto("/#/3d")
  const icons = page.locator("section").last()
  await icons.scrollIntoViewIfNeeded()
  await expect(icons.locator("img").first()).toHaveJSProperty("complete", true)
  await page.waitForFunction(() => [...document.images].every((i) => i.complete))
  await expect(icons).toHaveScreenshot("icons-3d.png")
})
