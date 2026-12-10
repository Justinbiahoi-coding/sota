import { formatPrice } from "@/lib/mock-data"

export function isLiveProduct(id: string) {
  return /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)
}

export function formatShopPrice(amount: number, productId: string) {
  return isLiveProduct(productId)
    ? new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(amount)
    : formatPrice(amount)
}

export function formatVndOrPrice(centsOrAmount: number | string, free = "Miễn phí") {
  const num = typeof centsOrAmount === "string" ? Number.parseFloat(centsOrAmount) : centsOrAmount
  if (Number.isNaN(num) || num === 0) return free
  if (num >= 1000) return `${Math.round(num).toLocaleString("vi-VN")}₫`
  return formatPrice(num, free)
}
