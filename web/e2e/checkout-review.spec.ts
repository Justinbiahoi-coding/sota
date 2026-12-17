import { expect, test } from "@playwright/test"

const productId = "ec90895e-efa1-4f6a-8f88-63c340e4de61"
const name = "Bưu thiếp minh họa"

test("reviews a price and stock change before confirming the demonstration order", async ({
  page,
}) => {
  await page.addInitScript(
    ({ productId, name }) => {
      localStorage.setItem(
        "sota_cart",
        JSON.stringify([
          {
            productId,
            name,
            qty: 2,
            price: 54000,
            inventory: 5,
            image: "/souvenirs-editorial.webp",
            museumSlug: "lich-su-tu-nhien",
          },
        ])
      )
    },
    { productId, name }
  )
  const orderCalls: string[] = []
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
    if (path.endsWith(`/products/${productId}`)) {
      return route.fulfill({
        headers,
        json: {
          data: {
            id: productId,
            name,
            museum_id: "museum-1",
            stock_quantity: 1,
            price: "55000",
            status: "published",
          },
        },
      })
    }
    if (path === "/api/v1/carts" && method === "GET")
      return route.fulfill({ headers, json: { data: [] } })
    if (path === "/api/v1/carts" && method === "POST")
      return route.fulfill({ headers, json: { data: { id: "cart-1", items: [] } } })
    if (path.endsWith("/cart-1/items") && method === "POST") {
      expect(request.postDataJSON()).toMatchObject({ product_id: productId, quantity: 1 })
      return route.fulfill({ headers, json: { data: {} } })
    }
    if (path.endsWith("/cart-1/checkout")) {
      orderCalls.push(path)
      return route.fulfill({
        headers,
        json: { data: { invoice: { invoice_number: "INV-DEMO-001" } } },
      })
    }
    return route.abort()
  })

  await page.goto("/gio-hang")
  await expect(page.getByRole("heading", { name: "Đặt hàng thử nghiệm" })).toBeVisible()
  const recipient = page.getByLabel("Họ và tên")
  await recipient.fill("Khách thử nghiệm")
  await page.getByLabel("Số điện thoại").fill("0900000000")
  await page.getByLabel("Địa chỉ giao hàng").fill("Địa chỉ mẫu")
  const submit = page.getByRole("button", { name: "Xác nhận đơn thử nghiệm" })
  await submit.click()
  const line = page.getByRole("listitem").filter({ hasText: name })
  await expect(line).toHaveText(/Giá mới.*55\.000/)
  await expect(line).toHaveText(/Chỉ còn 1 món/)
  await expect(submit).toBeDisabled()
  expect(orderCalls).toHaveLength(0)
  await page.getByRole("button", { name: `Cập nhật ${name}` }).click()
  await expect(recipient).toHaveValue("Khách thử nghiệm")
  await expect(page.getByText(/85\.000/)).toBeVisible()
  await submit.click()
  await expect(page.getByText("Đã xác nhận đơn thử nghiệm")).toBeVisible()
  await expect(page.getByText("INV-DEMO-001")).toBeVisible()
  expect(orderCalls).toHaveLength(1)
})
