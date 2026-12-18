import { type Page, type TestInfo, expect, test } from "@playwright/test"

async function capture(page: Page, info: TestInfo, name: string) {
  await page.evaluate(async () => {
    await document.fonts.ready
  })
  const broken = await page.evaluate(() =>
    Array.from(document.images)
      .filter((image) => !image.complete || image.naturalWidth === 0)
      .map((image) => image.src)
  )
  expect(broken).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false)
  const scope = (await page.locator("dialog[open]").count())
    ? page.locator("dialog[open]")
    : page.locator("main")
  const controls = scope
    .locator("button:enabled, a[href], input:enabled, select:enabled, textarea:enabled")
    .filter({ visible: true })
  for (const control of await controls.all()) {
    await control.evaluate((element) =>
      element.scrollIntoView({ block: "center", behavior: "instant" })
    )
    expect(
      await control.evaluate((element) => {
        const box = element.getBoundingClientRect()
        const target = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
        return target === element || element.contains(target)
      }),
      `Blocked control: ${await control.textContent()}`
    ).toBe(true)
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }))
  await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: true })
}

const pageErrors = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page }) => {
  const errors: string[] = []
  pageErrors.set(page, errors)
  page.on("pageerror", (error) => errors.push(error.message))
})
test.afterEach(async ({ page }) => {
  expect(pageErrors.get(page)).toEqual([])
})

const id = "ec90895e-efa1-4f6a-8f88-63c340e4de61"

test("recovers valid cart rows and reopens device-only tickets and orders as a guest", async ({
  page,
}, info) => {
  await page.addInitScript((productId) => {
    if (sessionStorage.getItem("recovery-fixture-seeded")) return
    sessionStorage.setItem("recovery-fixture-seeded", "1")
    const item = {
      productId,
      name: "Bưu thiếp",
      price: 55000,
      image: "/souvenirs-editorial.webp",
      qty: 1,
      museumSlug: "lich-su-tu-nhien",
    }
    localStorage.setItem("sota_cart", JSON.stringify([null, item, { productId: "broken", qty: 1 }]))
    localStorage.setItem(
      "sota_tickets",
      JSON.stringify([
        {
          code: "BK-DEVICE",
          museum: "Bảo tàng mẫu",
          date: "2026-12-22",
          time: "11:00-13:00",
          adults: 2,
          children: 0,
          total: 0,
          demo: true,
        },
      ])
    )
    localStorage.setItem(
      "sota_orders",
      JSON.stringify([
        {
          id: "ORD-DEVICE",
          items: [{ ...item, productId: "postcard-water-lilies", price: 350 }],
          total: 470,
          name: "Khách",
          address: "Mẫu",
          createdAt: "2026-12-13",
          demo: true,
        },
      ])
    )
  }, id)
  await page.goto("/gio-hang")
  await expect(page.getByText(/Đã khôi phục các vật phẩm hợp lệ/)).toBeVisible()
  await expect(page.getByText("Bưu thiếp", { exact: true })).toBeVisible()
  await expect(page.getByText(/NaN/)).toHaveCount(0)
  await capture(page, info, "cart-recovered")
  await page.reload()
  await expect(page.getByText("Bưu thiếp", { exact: true })).toBeVisible()
  await page.goto("/tai-khoan?tab=tickets#thu-nghiem-tren-thiet-bi")
  await page.getByRole("button", { name: "Xem vé mẫu BK-DEVICE" }).click()
  await expect(page.getByRole("dialog", { name: "Vé thử nghiệm trên thiết bị" })).toContainText(
    "BK-DEVICE"
  )
  await capture(page, info, "device-ticket")
  const pdf = await page.pdf({ format: "A4" })
  expect(pdf.toString("latin1").match(/\/Type \/Page\b/g)).toHaveLength(1)
  await page.getByRole("dialog").getByRole("button", { name: "Đóng" }).click()
  await page.getByRole("link", { name: "Đơn trên thiết bị (1)" }).click()
  await page.getByRole("button", { name: "Xem đơn mẫu ORD-DEVICE" }).click()
  await expect(page.getByRole("dialog", { name: "Đơn thử nghiệm trên thiết bị" })).toContainText(
    "Bưu thiếp"
  )
  await capture(page, info, "device-order")
})

test("retries the same checkout after losing the response and reloading the page", async ({
  page,
}, info) => {
  await page.addInitScript((productId) => {
    if (sessionStorage.getItem("retry-fixture-seeded")) return
    sessionStorage.setItem("retry-fixture-seeded", "1")
    localStorage.setItem(
      "sota_cart",
      JSON.stringify([
        {
          productId,
          name: "Bưu thiếp",
          price: 55000,
          image: "/souvenirs-editorial.webp",
          qty: 1,
          inventory: 2,
          museumSlug: "lich-su-tu-nhien",
        },
      ])
    )
  }, id)
  const cartCalls: string[] = []
  let created = 0
  await page.route("**/api/v1/**", async (route) => {
    const req = route.request()
    const pathname = new URL(req.url()).pathname
    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "content-type,authorization",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    }
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers })
    if (pathname.endsWith(`/products/${id}`))
      return route.fulfill({
        headers,
        json: {
          data: {
            id,
            museum_id: "museum-1",
            price: "55000",
            stock_quantity: 2,
            status: "published",
          },
        },
      })
    if (pathname === "/api/v1/carts" && req.method() === "GET")
      return route.fulfill({ headers, json: { data: [] } })
    if (pathname === "/api/v1/carts" && req.method() === "POST") {
      created += 1
      return route.fulfill({ headers, json: { data: { id: "cart-original", items: [] } } })
    }
    if (pathname.endsWith("/cart-original/items"))
      return route.fulfill({ headers, json: { data: {} } })
    if (pathname.endsWith("/cart-original/checkout")) {
      cartCalls.push(req.postData()!)
      if (cartCalls.length === 1) return route.abort("connectionreset")
      return route.fulfill({
        headers,
        json: { data: { invoice: { invoice_number: "INV-RESTORED" } } },
      })
    }
    return route.abort()
  })
  await page.goto("/gio-hang")
  await page.getByLabel("Họ và tên").fill("Khách thử nghiệm")
  await page.getByLabel("Số điện thoại").fill("0000000000")
  await page.getByLabel("Địa chỉ giao hàng").fill("Địa chỉ mẫu")
  await page.getByRole("button", { name: "Xác nhận đơn thử nghiệm", exact: true }).click()
  await expect(page.getByRole("button", { name: "Kiểm tra đơn trước" })).toBeEnabled()
  await page.reload()
  await expect(page.getByRole("button", { name: "Kiểm tra đơn trước" })).toBeVisible()
  await capture(page, info, "checkout-pending")
  await page.getByRole("button", { name: "Kiểm tra đơn trước" }).click()
  await expect(page.getByText("INV-RESTORED")).toBeVisible()
  expect(cartCalls).toHaveLength(2)
  expect(cartCalls[1]).toBe(cartCalls[0])
  expect(created).toBe(1)
  await capture(page, info, "checkout-replayed")
})

test("opens a newly created local booking in the device ticket history", async ({ page }, info) => {
  await page.clock.setFixedTime(new Date("2026-12-21T15:00:00Z"))
  await page.route("**/api/v1/**", (route) =>
    route.fulfill({ json: { data: [] }, headers: { "Access-Control-Allow-Origin": "*" } })
  )
  await page.goto("/dat-ve?mode=demo&museum=lich-su-tu-nhien")
  await page
    .getByRole("button", { name: "Chọn ngày và giờ" })
    .filter({ visible: true })
    .first()
    .click()
  await page
    .getByRole("region", { name: "Chọn ngày và khung giờ" })
    .getByRole("button", { name: "11:00-13:00" })
    .click()
  await page.getByRole("button", { name: "Chọn loại vé" }).filter({ visible: true }).first().click()
  await page
    .getByRole("button", { name: /Xác nhận đặt vé|Hoàn tất đặt vé/ })
    .filter({ visible: true })
    .first()
    .click()
  await expect(page.getByText("Vé thử nghiệm đã sẵn sàng.", { exact: true })).toBeVisible()
  await capture(page, info, "booking-confirmed")
  await page.getByRole("link", { name: /Xem vé/ }).click()
  await expect(page.getByRole("button", { name: /Xem vé mẫu BK-/ })).toBeVisible()
})
