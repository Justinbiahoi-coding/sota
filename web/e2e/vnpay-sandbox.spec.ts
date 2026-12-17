import { expect, test } from "@playwright/test"

const id = "ec90895e-efa1-4f6a-8f88-63c340e4de61"
const reference = id.replaceAll("-", "")
const gateway = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html"

test("starts the Sandbox option and verifies the browser return against the order API", async ({
  page,
}) => {
  test.skip(
    process.env.NEXT_PUBLIC_VNPAY_SANDBOX_ENABLED !== "true",
    "Requires the sandbox-enabled frontend build"
  )
  await page.addInitScript((productId) => {
    if (!localStorage.getItem("vnpay-fixture-seeded")) {
      localStorage.setItem(
        "sota_cart",
        JSON.stringify([
          {
            productId,
            name: "Bưu thiếp",
            price: 55000,
            qty: 1,
            inventory: 2,
            image: "/souvenirs-editorial.webp",
            museumSlug: "lich-su-tu-nhien",
          },
        ])
      )
      localStorage.setItem("vnpay-fixture-seeded", "1")
    }
  }, id)
  await page.route(`${gateway}**`, (route) =>
    route.fulfill({ body: "VNPay Sandbox fixture", contentType: "text/html" })
  )

  let paid = false
  let submitted = 0
  await page.route("**/api/v1/**", async (route) => {
    const request = route.request()
    const method = request.method()
    const path = new URL(request.url()).pathname
    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "content-type,authorization",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    }
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers })
    if (path.endsWith(`/products/${id}`)) {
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
    }
    if (path === "/api/v1/carts" && method === "GET")
      return route.fulfill({ headers, json: { data: [] } })
    if (path === "/api/v1/carts" && method === "POST")
      return route.fulfill({ headers, json: { data: { id: "cart-1", items: [] } } })
    if (path.endsWith("/cart-1/items")) return route.fulfill({ headers, json: { data: {} } })
    if (path.endsWith("/cart-1/vnpay-checkout")) {
      expect(request.postDataJSON()).toMatchObject({ expected_total: "85000.00" })
      submitted += 1
      return route.fulfill({
        headers,
        json: { data: { order_id: id, payment_url: `${gateway}?vnp_TxnRef=${reference}` } },
      })
    }
    if (path.endsWith(`/shop-orders/${id}`)) {
      return route.fulfill({
        headers,
        json: {
          data: {
            order: { payment_method: "vnpay_sandbox", payment_status: paid ? "paid" : "unpaid" },
            invoice: paid ? { invoice_number: "SHP-SANDBOX-1" } : null,
          },
        },
      })
    }
    return route.abort()
  })

  const returnUrl = new URL(
    `/gio-hang/ket-qua-vnpay?vnp_TxnRef=${reference}&vnp_ResponseCode=00`,
    test.info().project.use.baseURL
  )
  await page.goto("/gio-hang")
  await expect(page.getByRole("button", { name: "Xác nhận đơn thử nghiệm" })).toBeVisible()
  await page.getByLabel("Họ và tên").fill("Khách thử nghiệm")
  await page.getByLabel("Số điện thoại").fill("0900000000")
  await page.getByLabel("Địa chỉ giao hàng").fill("Địa chỉ mẫu")
  await page.getByRole("button", { name: "Thanh toán qua VNPay Sandbox" }).click()
  await expect(page).toHaveURL(new RegExp(`vnp_TxnRef=${reference}`))
  await expect(page.getByText("VNPay Sandbox fixture")).toBeVisible()
  await page.goto(returnUrl.href)
  await expect(page.getByText("Chờ VNPay Sandbox xác nhận")).toBeVisible()
  expect(submitted).toBe(1)

  paid = true
  await page.getByRole("button", { name: "Kiểm tra lại" }).click()
  await expect(page.getByText("VNPay Sandbox đã xác nhận")).toBeVisible()
  await expect(page.getByText(/SHP-SANDBOX-1/)).toBeVisible()
  await expect.poll(() => page.evaluate(() => localStorage.getItem("sota_cart"))).toBe("[]")
})
