import type { Metadata } from "next"
import type { ReactNode } from "react"

export const metadata: Metadata = {
  title: "Bảng điều khiển quản trị",
  description:
    "Cổng quản lý hiện vật, loại vé, soát vé, sản phẩm và đơn hàng dành cho quản trị viên bảo tàng.",
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div data-admin-layout className="h-dvh overflow-y-auto overscroll-none bg-[#f7f6ef]">
      {children}
    </div>
  )
}
