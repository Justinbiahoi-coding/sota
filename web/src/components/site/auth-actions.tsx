"use client"

import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import type { User } from "@supabase/supabase-js"
import { UserRound } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

const icon =
  "inline-flex size-9 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-[#2b2b2b] hover:text-white"
const actionBtn =
  "inline-flex h-[26px] items-center justify-center rounded-[2px] border border-white/30 bg-transparent px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:border-white hover:bg-white hover:text-black cursor-pointer"

export function AuthActions() {
  const [user, setUser] = useState<User | null | undefined>(undefined) // undefined = loading
  const router = useRouter()

  useEffect(() => {
    try {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
        // Chế độ Mock Test độc lập: đọc từ localStorage client
        const localUser =
          typeof window !== "undefined" ? localStorage.getItem("sota_user_name") : null
        queueMicrotask(() => setUser(localUser ? ({ email: localUser } as unknown as User) : null))
        return
      }

      const supabase = createClient()
      supabase.auth
        .getUser()
        .then(({ data }) => setUser(data?.user ?? null))
        .catch(() => {
          const localUser =
            typeof window !== "undefined" ? localStorage.getItem("sota_user_name") : null
          setUser(localUser ? ({ email: localUser } as unknown as User) : null)
        })

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_, session) => {
        setUser(session?.user ?? null)
      })
      return () => subscription?.unsubscribe()
    } catch {
      const localUser =
        typeof window !== "undefined" ? localStorage.getItem("sota_user_name") : null
      queueMicrotask(() => setUser(localUser ? ({ email: localUser } as unknown as User) : null))
    }
  }, [])

  const signOut = async () => {
    try {
      if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
        await createClient().auth.signOut()
      }
    } catch {
      // Ignored in mock mode
    }
    if (typeof window !== "undefined") {
      localStorage.removeItem("sota_user_name")
    }
    setUser(null)
    router.push("/")
    router.refresh()
  }

  // loading — reserve exact control width to avoid header shift
  if (user === undefined) return <span className="inline-block h-[26px] w-[108px]" />

  if (user) {
    return (
      <span className="inline-flex items-center gap-2">
        <Link
          href="/tai-khoan"
          className={cn(icon, "hidden sm:inline-flex")}
          aria-label="Tài khoản"
        >
          <UserRound className="size-[17px]" />
        </Link>
        <button type="button" onClick={signOut} className={cn(actionBtn, "hidden sm:inline-flex")}>
          Đăng xuất
        </button>
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-2">
      <Link href="/tai-khoan" className={cn(icon, "hidden sm:inline-flex")} aria-label="Tài khoản">
        <UserRound className="size-[17px]" />
      </Link>
      <Link href="/dang-nhap" className={cn(actionBtn, "hidden sm:inline-flex")}>
        Đăng nhập
      </Link>
    </span>
  )
}
