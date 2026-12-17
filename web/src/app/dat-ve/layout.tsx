import type { Metadata } from "next"
import type { ReactNode } from "react"

export const metadata: Metadata = {
  title: "Đặt vé & Lên lịch tham quan",
  description:
    "Kiểm tra giờ mở cửa theo giờ Washington, D.C., chính sách vào cửa và đặt vé tham quan Smithsonian.",
}

export default function BookingLayout({ children }: { children: ReactNode }) {
  return children
}
