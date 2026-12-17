import { products } from "@/lib/mock-data"
import {
  inferShopCategory,
  normalizeShopText,
  shopMuseumName,
  shopMuseumSlug,
  shopSearchText,
} from "@/lib/shop-discovery"
import { expect, it } from "vitest"

it("folds Vietnamese accents and common punctuation", () => {
  expect(normalizeShopText("  ĐIÊU khắc & Mỹ-thuật  ")).toBe("dieu khac va my thuat")
  expect(normalizeShopText("Sa\u0301ch")).toBe("sach")
})

it("shares the category inference and recognizes words rather than substrings", () => {
  expect(inferShopCategory("Chao Shao-an Boxed Notecards")).toBe("Postcard")
  expect(inferShopCategory("Lá thư", "ART-PRINT-12")).toBe("Postcard")
  expect(inferShopCategory("Sách chuyên khảo")).toBe("Sách nghệ thuật")
  expect(inferShopCategory("Silk scarf")).toBe("Thời trang")
  expect(inferShopCategory("Cardinal figurine")).toBe("Lưu niệm")
})

it("indexes both catalogue and API museum names, descriptions and category labels", () => {
  expect(shopMuseumSlug("national-museum-of-asian-art")).toBe("nghe-thuat-chau-a")
  expect(shopMuseumSlug("future-museum")).toBe("future-museum")
  expect(shopMuseumName("national-museum-of-asian-art")).toBe("Bảo tàng Nghệ thuật châu Á")
  const item = {
    ...products[0],
    category: "Postcard" as const,
    description: "Phiên bản đặc biệt",
    museumSlug: "national-museum-of-asian-art",
  }
  const known = shopSearchText(item)
  expect(known).toContain("ban dac biet")
  expect(known).toContain("buu thiep")
  expect(known).toContain("bao tang nghe thuat chau a")
  expect(known).toContain("national museum of asian art")
  expect(shopSearchText({ ...item, museumSlug: "future-museum" }, "Bảo tàng Mới")).toContain(
    "bao tang moi"
  )
})
