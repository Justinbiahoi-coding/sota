import { AuthScene } from "@/components/auth/auth-scene"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Đăng ký" }

export default function Page() {
  return <AuthScene mode="register" />
}
