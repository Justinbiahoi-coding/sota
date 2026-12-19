import { expect, test } from "@playwright/test"

test("shows the correct admission policy and Washington schedule", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-21T15:00:00Z"))
  await page.goto("/dat-ve?museum=hang-khong-vu-tru")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lên lịch tham quan")
  await expect(page.getByRole("radio")).toHaveCount(6)
  await expect(page.getByRole("radio", { name: /Hàng không và Vũ trụ/ })).toBeChecked()
  await expect(
    page.getByRole("link", { name: "Lấy vé miễn phí trên Smithsonian" })
  ).toHaveAttribute("href", "https://airandspace.si.edu/visit/museum-dc")

  await page.locator("label.sota-plan__museum").filter({ hasText: "Lịch sử Tự nhiên" }).click()
  await expect(page.getByText("Miễn phí · Không cần vé")).toBeVisible()
  const date = page.getByLabel(/Ngày tham quan/)
  await date.fill("2026-12-25")
  await expect(page.getByRole("status").filter({ hasText: "Đóng cửa ngày 25/12" })).toBeVisible()
  await page.locator("label.sota-plan__museum").filter({ hasText: "Hirshhorn" }).click()
  await date.fill("2026-12-21")
  await expect(page.getByRole("status").filter({ hasText: "12:00–17:30" })).toBeVisible()
})

test("restores an API-backed demo booking after returning from sign-in", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-21T15:00:00Z"))
  await page.route("**/api/v1/**", async (route) => {
    const request = route.request()
    const path = new URL(request.url()).pathname
    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "content-type,authorization",
    }
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers })
    if (path === "/api/v1/museums") {
      return route.fulfill({
        headers,
        json: {
          data: [
            {
              id: "museum-1",
              slug: "national-museum-of-natural-history",
              name: "National Museum of Natural History",
            },
          ],
        },
      })
    }
    if (path.endsWith("/ticket-types")) {
      return route.fulfill({
        headers,
        json: { data: [{ id: "tier-1", name: "Vé mẫu", price: "0", is_available: true }] },
      })
    }
    if (path === "/api/v1/ticket-orders" && request.method() === "POST") {
      return route.fulfill({
        status: 401,
        headers,
        json: { error: { code: "unauthorized", message: "Login required" } },
      })
    }
    return route.fallback()
  })

  await page.goto("/dat-ve?mode=demo&museum=lich-su-tu-nhien")
  await page
    .getByRole("button", { name: "Chọn ngày và giờ" })
    .filter({ visible: true })
    .first()
    .click()
  const schedule = page.getByRole("region", { name: "Chọn ngày và khung giờ" })
  await expect(schedule.getByRole("button", { name: "09:00-11:00" })).toHaveCount(0)
  await schedule.getByRole("button", { name: "11:00-13:00" }).click()
  await page.getByRole("button", { name: "Chọn loại vé" }).filter({ visible: true }).first().click()
  await page.getByRole("button", { name: "Tăng Vé mẫu" }).click()
  const confirm = page
    .getByRole("button", { name: /Xác nhận đặt vé|Hoàn tất đặt vé/ })
    .filter({ visible: true })
    .first()
  await confirm.click()
  const signIn = page.getByRole("link", { name: /Đăng nhập ngay/ })
  await expect(signIn).toBeVisible()
  const next = new URL((await signIn.getAttribute("href"))!, page.url()).searchParams.get("next")
  expect(next).toBe("/dat-ve?mode=demo&resume=1")
  await signIn.click()
  await expect(page).toHaveURL(/\/dang-nhap\?next=/)
  // Reproduce the return navigation without creating a user or a real order.
  await page.goto(next!)
  await expect(page.getByText(/Đã khôi phục lựa chọn/)).toBeVisible()
  const preview = page.getByRole("complementary", { name: "Bản xem trước vé thử nghiệm" })
  await expect(preview.getByText("11:00-13:00")).toBeVisible()
  await expect(preview.getByText("2 khách")).toBeVisible()
  await expect(confirm).toBeEnabled()
})
