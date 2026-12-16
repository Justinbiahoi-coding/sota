import { test, expect } from "@playwright/test"

// Credentials không bao giờ đi qua UI — globalSetup đã xác thực qua Supabase
// REST API và lưu vào storageState. Project "chromium-auth" load state đó trước
// khi mở browser, nên trace/report không có email hay password nào.
test.use({ trace: "off" })

test.describe("Authentication flow", () => {
  test("trang đăng nhập hiển thị đúng", async ({ page }) => {
    // Xóa storageState để test trang login ở trạng thái guest
    await page.context().clearCookies()
    await page.goto("/dang-nhap")
    await expect(page).toHaveTitle(/Sota/)
    await expect(page.getByRole("button", { name: /đăng nhập/i })).toBeVisible()
  })

  test("đã đăng nhập → redirect khỏi trang login", async ({ page }) => {
    // storageState đã load session — truy cập /dang-nhap phải redirect ra
    await page.goto("/dang-nhap")
    await expect(page).not.toHaveURL("/dang-nhap")
  })

  test("trang tài khoản accessible khi đã đăng nhập", async ({ page }) => {
    await page.goto("/tai-khoan")
    await expect(page).not.toHaveURL("/dang-nhap")
    await expect(page).toHaveTitle(/Sota/)
  })

  test("hiển thị lỗi khi sai mật khẩu", async ({ page }) => {
    // Test này dùng sai credentials chủ ý — không phải secret
    await page.context().clearCookies()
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
    await expect(page.getByRole("list")).toBeVisible({ timeout: 10000 })
  })
})
