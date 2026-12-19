import { expect, test } from "@playwright/test"

const postcardId = "283c7236-7ffe-41a5-9764-efec41842f4a"
const modelId = "ef594b8d-4cb7-49ca-b2a5-82cb56da90fb"
const postcard = {
  id: postcardId,
  museum_id: "asian",
  name: "Chao Shao-an Boxed Notecards",
  price: "99000",
  stock_quantity: 3,
}
const model = {
  id: modelId,
  museum_id: "air",
  name: "Mô hình Apollo",
  price: "189000",
  stock_quantity: 6,
}
const museums = [
  { id: "asian", slug: "national-museum-of-asian-art", name: "National Museum of Asian Art" },
  { id: "air", slug: "national-air-and-space-museum", name: "National Air and Space Museum" },
]

test("finds Vietnamese museum names and recovers an unavailable collection in place", async ({
  page,
}) => {
  const requests: string[] = []
  await page.route("**/api/v1/**", async (route) => {
    const path = new URL(route.request().url()).pathname
    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "content-type,authorization",
    }
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers })
    if (path === "/api/v1/museums") return route.fulfill({ headers, json: { data: museums } })
    if (path === "/api/v1/museums/asian/products") {
      requests.push("asian")
      return route.fulfill({ headers, json: { data: [postcard] } })
    }
    if (path === "/api/v1/museums/air/products") {
      const failedOnce = requests.includes("air")
      requests.push("air")
      if (failedOnce) return route.fulfill({ headers, json: { data: [model] } })
      return route.fulfill({
        status: 503,
        headers,
        json: { error: { code: "unavailable", message: "Unavailable" } },
      })
    }
    if (path === `/api/v1/products/${postcardId}`)
      return route.fulfill({ headers, json: { data: postcard } })
    if (path.startsWith("/api/v1/media")) {
      return route.fulfill({
        headers,
        json: {
          data: [
            {
              media_type: "image",
              public_url: new URL("/souvenirs-editorial.webp", page.url()).href,
            },
          ],
        },
      })
    }
    return route.fallback()
  })

  await page.goto("/cua-hang")
  await expect(page.getByText("Một số bộ sưu tập chưa tải được")).toBeVisible()
  const search = page.getByRole("searchbox", { name: "Tìm quà lưu niệm" })
  const card = page.getByRole("link", { name: /Chao Shao-an/ })
  for (const query of ["Bảo tàng Nghệ thuật châu Á", "bao tang nghe-thuat chau a"]) {
    await search.fill(query)
    await expect(card).toHaveText(/Bưu thiếp.*Chao Shao-an/)
  }

  const filters = page.getByRole("button", { name: "Lọc", exact: true })
  if (await filters.isVisible()) {
    await expect(filters).toHaveAttribute("aria-expanded", "false")
    await filters.click()
    await expect(filters).toHaveAttribute("aria-expanded", "true")
  }
  await expect(page.locator("#shop-catalog-filters select").first()).toBeVisible()

  await search.fill("hang khong va vu tru")
  await expect(page.getByText("Không tìm thấy vật phẩm")).toHaveCount(0)
  await page.getByRole("button", { name: "Thử lại" }).click()
  await expect(page.getByRole("heading", { name: model.name })).toBeVisible()
  await expect(page.getByText("Một số bộ sưu tập chưa tải được")).toHaveCount(0)
  expect(requests.filter((name) => name === "asian")).toHaveLength(1)
  expect(requests.filter((name) => name === "air")).toHaveLength(2)

  await search.fill("chao shao")
  await card.click()
  await expect(page.getByRole("heading", { level: 1, name: postcard.name })).toBeVisible()
  await expect(page.locator(".sota-shop-detail .gallery-kicker").first()).toHaveText("Bưu thiếp")
})
