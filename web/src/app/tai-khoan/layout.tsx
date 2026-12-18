import type { Metadata } from "next"
import type { ReactNode } from "react"

export const metadata: Metadata = {
  title: "Tài khoản & Vé của tôi",
  description:
    "Quản lý vé vào cửa có mã QR, theo dõi đơn lưu niệm và cập nhật thông tin hội viên Sota.",
}

export default function AccountLayout({ children }: { children: ReactNode }) {
  return children
}
