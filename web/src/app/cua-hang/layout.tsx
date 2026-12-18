import type { Metadata } from "next"
import type { ReactNode } from "react"

export const metadata: Metadata = {
  title: "Cửa hàng lưu niệm",
  description:
    "Bưu thiếp, sách mỹ thuật, mô hình và quà tặng chính thức lấy cảm hứng từ bộ sưu tập Smithsonian.",
}

export default function ShopLayout({ children }: { children: ReactNode }) {
  return children
}
