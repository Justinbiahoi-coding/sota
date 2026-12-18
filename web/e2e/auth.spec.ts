import { expect, test } from "@playwright/test"

// Disable tracing for auth tests — credentials must never appear in traces/reports
test.use({ trace: "off", video: "off" })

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

test.describe("Booking flow", () => {
  test("trang đặt vé hiển thị danh sách bảo tàng", async ({ page }) => {
    await page.goto("/dat-ve")
    await expect(page).toHaveTitle(/Sota/)
    // Chờ dữ liệu load từ API
    await expect(page.getByRole("list")).toBeVisible({ timeout: 10000 })
  })
})
