import { type Product, type ProductCategory, museums } from "@/lib/mock-data"

const MUSEUM_SLUGS: Record<string, string> = {
  "national-museum-of-natural-history": "lich-su-tu-nhien",
  "national-air-and-space-museum": "hang-khong-vu-tru",
  "national-museum-of-american-history": "lich-su-hoa-ky",
  "national-portrait-gallery": "phong-tranh-chan-dung",
  "hirshhorn-museum-and-sculpture-garden": "hirshhorn",
  "national-museum-of-asian-art": "nghe-thuat-chau-a",
}

const MUSEUMS_BY_SLUG = new Map(museums.map((museum) => [museum.slug, museum]))

export const SHOP_CATEGORY_LABELS: Record<ProductCategory, string> = {
  Postcard: "Bưu thiếp",
  "Sách nghệ thuật": "Sách nghệ thuật",
  "Lưu niệm": "Lưu niệm",
  "Thời trang": "Thời trang",
}

export function shopMuseumSlug(slug: string) {
  return Object.hasOwn(MUSEUM_SLUGS, slug) ? MUSEUM_SLUGS[slug] : slug
}

export function shopMuseumName(slug: string) {
  return MUSEUMS_BY_SLUG.get(shopMuseumSlug(slug))?.name
}

export function normalizeShopText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replaceAll("đ", "d")
    .replaceAll("&", " va ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
}

export function inferShopCategory(name: string, sku?: string | null): ProductCategory {
  const text = normalizeShopText(`${name} ${sku ?? ""}`)
  if (/\b(postcards?|note ?cards?|greeting cards?|cards?|prints?|thiep)\b/.test(text))
    return "Postcard"
  if (/\b(books?|guides?|sach|chuyen khao|tap chi)\b/.test(text)) return "Sách nghệ thuật"
  if (/\b(hoodies?|shirts?|sweatshirts?|pullovers?|silk|lua|ao|apparel|totes?)\b/.test(text))
    return "Thời trang"
  return "Lưu niệm"
}

export function shopSearchText(product: Product, sourceMuseumName = "") {
  const museum = MUSEUMS_BY_SLUG.get(shopMuseumSlug(product.museumSlug))
  return normalizeShopText(
    [
      product.name,
      product.description,
      SHOP_CATEGORY_LABELS[product.category],
      product.category,
      museum?.name,
      museum?.nameEn,
      product.museumSlug,
      sourceMuseumName,
    ].join(" ")
  )
}
