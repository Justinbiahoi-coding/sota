import type { Metadata } from "next"
import type { ReactNode } from "react"

export const metadata: Metadata = {
  title: "Quên mật khẩu",
  description: "Yêu cầu liên kết đặt lại mật khẩu cho tài khoản hội viên bảo tàng Sota.",
}

export default function ForgotPasswordLayout({ children }: { children: ReactNode }) {
  return children
}

