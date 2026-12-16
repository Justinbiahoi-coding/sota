import { test, expect } from "@playwright/test"

// Tắt trace cho auth tests — trace ghi lại request body (email + password)
// và artifact được upload public khi CI fail
test.use({ trace: "off" })

test.describe("Authentication flow", () => {
  test("trang đăng nhập hiển thị đúng", async ({ page }) => {
    await page.goto("/dang-nhap")
    await expect(page).toHaveTitle(/Sota/)
    await expect(page.getByRole("button", { name: /đăng nhập/i })).toBeVisible()
  })

  test("redirect về trang chủ sau khi đăng nhập thành công", async ({ page }) => {
    await page.goto("/dang-nhap")
    await page.getByLabel(/email/i).fill(process.env.E2E_USER_EMAIL ?? "test@sota.test")
    await page.getByLabel(/mật khẩu/i).fill(process.env.E2E_USER_PASSWORD ?? "password")
    await page.getByRole("button", { name: /đăng nhập/i }).click()
    // Chỉ verify redirect — không hardcode URL đích
    await expect(page).not.toHaveURL("/dang-nhap")
  })

  test("hiển thị lỗi khi sai mật khẩu", async ({ page }) => {
    await page.goto("/dang-nhap")
    await page.getByLabel(/email/i).fill("wrong@sota.test")
    await page.getByLabel(/mật khẩu/i).fill("wrongpassword")
    await page.getByRole("button", { name: /đăng nhập/i }).click()
    await expect(page.getByRole("alert")).toBeVisible()
  })
})
