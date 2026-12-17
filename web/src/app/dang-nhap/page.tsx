import { AuthScene } from "@/components/auth/auth-scene"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Đăng nhập" }

export default function Page() {
  return <AuthScene mode="login" />
}
