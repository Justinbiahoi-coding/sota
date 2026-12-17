import type { Metadata } from "next"
import type { ReactNode } from "react"

export const metadata: Metadata = {
  title: "Giỏ hàng & Thanh toán",
  description:
    "Kiểm tra vật phẩm đã chọn, đối chiếu giá và tồn kho, hoàn tất đặt hàng lưu niệm Smithsonian.",
}

export default function CartLayout({ children }: { children: ReactNode }) {
  return children
}
