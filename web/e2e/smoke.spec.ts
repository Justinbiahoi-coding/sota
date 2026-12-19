import { expect, test } from "@playwright/test"

// Smoke tests cho trang public — không cần auth, chạy được trên mọi môi trường
test.describe("Public pages load", () => {
  test("trang chủ hiển thị tên site", async ({ page }) => {
    await page.goto("/")
    await expect(page).toHaveTitle(/Sota/i)
  })

  test("trang đặt vé accessible", async ({ page }) => {
    await page.goto("/dat-ve")
    await expect(page).toHaveTitle(/Sota/i)
    // Không 404
    await expect(page.locator("body")).not.toContainText("404")
  })

  test("trang khám phá accessible", async ({ page }) => {
    await page.goto("/kham-pha")
    await expect(page).toHaveTitle(/Sota/i)
    await expect(page.locator("body")).not.toContainText("404")
  })

  test("trang cửa hàng accessible", async ({ page }) => {
    await page.goto("/cua-hang")
    await expect(page).toHaveTitle(/Sota/i)
    await expect(page.locator("body")).not.toContainText("404")
  })

  test("header navigation hiển thị", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("navigation", { name: "Điều hướng chính" })).toBeVisible()
  })
})
