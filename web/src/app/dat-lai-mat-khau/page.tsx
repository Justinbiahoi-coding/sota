"use client"

import { AuthShowcase } from "@/components/auth/auth-showcase"
import { evaluatePasswordStrength, translateAuthError } from "@/lib/auth-errors"
import { createClient } from "@/lib/supabase/client"
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { type FormEvent, useEffect, useState } from "react"
import "@/components/auth/auth-editorial.css"

const STRENGTH_COLORS: Record<number, string> = {
  1: "#c81e1e",
  2: "#d97706",
  3: "#16a34a",
  4: "#000000",
}

const METER_SLOTS = ["slot-1", "slot-2", "slot-3", "slot-4"] as const

export default function Page() {
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [note, setNote] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const url = new URL(window.location.href)
    const code = url.searchParams.get("code")
    if (!code) return
    let active = true
    const supabase = createClient()
    if (typeof supabase.auth.exchangeCodeForSession !== "function") return
    void supabase.auth
      .exchangeCodeForSession(code)
      .then(({ error }) => {
        if (!active) return
        if (error) {
          setNote(translateAuthError(error.message))
        }
      })
      .catch(() => {
        if (active) setNote(translateAuthError("invalid_link"))
      })
      .finally(() => {
        url.searchParams.delete("code")
        window.history.replaceState(
          window.history.state,
          "",
          `${url.pathname}${url.search}${url.hash}`
        )
      })
    return () => {
      active = false
    }
  }, [])

  const strength = evaluatePasswordStrength(password)
  const mismatch = confirm.length > 0 && password !== confirm

  const send = async (e: FormEvent) => {
    e.preventDefault()
    if (password !== confirm) {
      setNote("Hai mật khẩu chưa khớp nhau. Vui lòng nhập lại.")
      return
    }
    setLoading(true)
    setNote("")
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.updateUser({ password })
      setLoading(false)
      if (error) {
        setNote(translateAuthError(error.message))
        return
      }
      router.push("/dang-nhap")
    } catch {
      setLoading(false)
      setNote("Không thể cập nhật mật khẩu lúc này. Vui lòng thử lại.")
    }
  }

  return (
    <section className="sota-auth-shell gallery-page" aria-label="Đặt lại mật khẩu">
      <div className="sota-auth-panel">
        <div className="sota-auth-inner">
          <div className="sota-auth-header">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#c81e1e]">
              Cập nhật khóa bảo mật · Hồ sơ Sota
            </p>
            <h1 className="sota-auth-title mt-3 gallery-enter" data-enter>
              Đặt lại mật khẩu.
            </h1>
            <p className="sota-auth-lead">
              Thiết lập mật khẩu mới dài tối thiểu 8 ký tự để tiếp tục truy cập vé và đơn hàng của
              bạn.
            </p>
          </div>

          <form onSubmit={send} className="mt-7 grid gap-4" aria-busy={loading}>
            <div>
              <label htmlFor="reset-password" className="sota-auth-field-label">
                Mật khẩu mới
              </label>
              <div className="relative mt-1.5">
                <Lock
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone-500"
                />
                <input
                  id="reset-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="sota-auth-input ps-10 pe-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute inset-y-0 right-0 flex min-w-11 items-center justify-center text-stone-500 hover:text-black"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="mt-2" aria-live="polite">
                  <div className="grid grid-cols-4 gap-1">
                    {METER_SLOTS.map((slot, idx) => (
                      <span
                        key={slot}
                        className="h-1 transition-colors"
                        style={{
                          backgroundColor:
                            idx < strength.score ? STRENGTH_COLORS[strength.score] : "#e5e5e5",
                        }}
                      />
                    ))}
                  </div>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-stone-600">
                    Độ mạnh: {strength.label}
                  </p>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="reset-confirm" className="sota-auth-field-label">
                Nhập lại mật khẩu mới
              </label>
              <div className="relative mt-1.5">
                <Lock
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone-500"
                />
                <input
                  id="reset-confirm"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="sota-auth-input ps-10 pe-4"
                />
              </div>
              {mismatch && (
                <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[#c81e1e]">
                  Mật khẩu xác nhận chưa trùng khớp
                </p>
              )}
            </div>

            {note && (
              <div role="alert" className="sota-auth-alert space-y-2">
                <p>{note}</p>
                {(note.includes("hết hạn") || note.includes("gửi lại")) && (
                  <p>
                    <Link
                      href="/quen-mat-khau"
                      className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] underline underline-offset-4 hover:text-black"
                    >
                      Yêu cầu liên kết đặt lại mới
                    </Link>
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="gallery-action sota-auth-btn-primary mt-1"
            >
              <span>{loading ? "Đang lưu…" : "Lưu mật khẩu mới"}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </form>

          <div className="mt-7 border-t border-[#e5e5e5] pt-5">
            <Link
              href="/dang-nhap"
              className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-black hover:text-[#c81e1e]"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Quay lại đăng nhập
            </Link>
          </div>
        </div>
      </div>
      <AuthShowcase />
    </section>
  )
}
