import type { Metadata } from "next"
import type { ReactNode } from "react"

export const metadata: Metadata = {
  title: "Đặt lại mật khẩu",
  description: "Thiết lập mật khẩu mới an toàn cho tài khoản hội viên bảo tàng Sota.",
}

export default function ResetPasswordLayout({ children }: { children: ReactNode }) {
  return children
}

