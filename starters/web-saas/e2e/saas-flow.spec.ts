import { expect, test } from "@playwright/test"

// 1x1 transparent PNG: small, valid, and decodable by sharp (so the worker produces WebP variants).
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64")

test("sign up → organisation → project → upload becomes clean", async ({ page }) => {
  const id = Date.now().toString(36)

  // Unauthenticated users are sent to sign-in by the proxy.
  await page.goto("/projects")
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fprojects/)

  await page.getByRole("link", { name: "Create an account" }).click()
  await page.getByLabel("Your name").fill("E2E Tester")
  await page.getByLabel("Email").fill(`e2e-${id}@example.com`)
  await page.getByLabel("Password").fill("correct-horse-battery")
  await page.getByRole("button", { name: "Create account" }).click()

  // Onboarding: create the organisation (tenant).
  await expect(page.getByRole("heading", { name: "Set up your organisation" })).toBeVisible()
  await page.getByLabel("Organisation name").fill(`Acme ${id}`)
  await page.getByRole("button", { name: "Create organisation" }).click()

  await expect(page.getByRole("heading", { name: "Projects" })).toBeVisible()
  await expect(page.getByTestId("active-org")).toHaveText(`Acme ${id}`)
  await expect(page.getByText("No projects yet")).toBeVisible()

  // Server-side validation error is shown on the right field.
  await page.getByRole("button", { name: "Create a project" }).click()
  await page.getByLabel("Name").fill("Website relaunch")
  await page.getByLabel(/Budget/).fill("12abc")
  await page.getByRole("button", { name: "Create project" }).click()
  await expect(page.getByText("Enter an amount like 1500")).toBeVisible()

  await page.getByLabel(/Budget/).fill("1500.50")
  await page.getByRole("button", { name: "Create project" }).click()
  const row = page.getByRole("link", { name: /Website relaunch/ })
  await expect(row).toContainText("€1,500.50")

  // File flow: presign → PUT to storage → complete → scan → WebP variant shown.
  await row.click()
  await expect(page.getByRole("heading", { name: "Website relaunch" })).toBeVisible()
  await page.locator('input[type="file"]').setInputFiles({ name: "pixel.png", mimeType: "image/png", buffer: PNG })
  const file = page.getByTestId("uploaded-file")
  await expect(file.getByTestId("file-status")).toHaveText("Clean", { timeout: 45_000 })
  await expect(file.getByText(/WebP \d+px/)).toBeVisible({ timeout: 45_000 })
  await expect(file.getByRole("img", { name: "pixel.png" })).toBeVisible()

  // Inbox is reachable and permission-aware.
  await page.getByRole("link", { name: /Inbox/ }).click()
  await expect(page.getByRole("heading", { name: "Inbox" })).toBeVisible()
})
