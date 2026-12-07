"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ArrowRight, AtSign, Eye, EyeOff, Lock, UserRound } from "lucide-react"
import { AuthShowcase } from "@/components/auth/auth-showcase"
import {
  buildAuthHref,
  evaluatePasswordStrength,
  getSafeRedirect,
  translateAuthError,
} from "@/lib/auth-errors"
import { createClient } from "@/lib/supabase/client"
import "./auth-editorial.css"

type Mode = "login" | "register"

const COPY: Record<
  Mode,
  {
    title: string
    lead: string
    cta: string
    switchPrompt: string
    switchLabel: string
    switchTarget: "/dang-nhap" | "/dang-ky"
  }
> = {
  login: {
    title: "Đăng nhập.",
    lead: "Truy cập vé vào cửa có mã QR, theo dõi đơn lưu niệm và quản lý hồ sơ tại cả 6 bảo tàng Smithsonian.",
    cta: "Đăng nhập vào Sota",
    switchPrompt: "Chưa có hồ sơ hội viên?",
    switchLabel: "Đăng ký tài khoản mới",
    switchTarget: "/dang-ky",
  },
  register: {
    title: "Đăng ký hội viên.",
    lead: "Khởi tạo tài khoản Sota miễn phí để đặt vé khung giờ, lưu hiện vật yêu thích và nhận hóa đơn lưu niệm.",
    cta: "Tạo tài khoản Sota",
    switchPrompt: "Đã có tài khoản Sota?",
    switchLabel: "Đăng nhập ngay",
    switchTarget: "/dang-nhap",
  },
}

const STRENGTH_COLORS: Record<number, string> = {
  1: "#eb0400",
  2: "#d97706",
  3: "#16a34a",
  4: "#000000",
}

const METER_SLOTS = ["slot-1", "slot-2", "slot-3", "slot-4"] as const

export function AuthScene({ mode }: { mode: Mode }) {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const [nameValue, setNameValue] = useState("")
  const [emailValue, setEmailValue] = useState("")
  const [passwordValue, setPasswordValue] = useState("")
  const [confirmValue, setConfirmValue] = useState("")
  const [nextParam, setNextParam] = useState<string | null>(null)
  const [capsLockOn, setCapsLockOn] = useState(false)
  const [note, setNote] = useState<{ kind: "error" | "success"; text: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    const rawNext = new URLSearchParams(window.location.search).get("next")
    if (rawNext) {
      queueMicrotask(() => setNextParam(rawNext))
    }
  }, [])

  const copy = COPY[mode]
  const strength = evaluatePasswordStrength(passwordValue)
  const passwordsMismatch =
    mode === "register" && confirmValue.length > 0 && passwordValue !== confirmValue
  const loginHref = buildAuthHref("/dang-nhap", nextParam)
  const registerHref = buildAuthHref("/dang-ky", nextParam)
  const switchHref = copy.switchTarget === "/dang-ky" ? registerHref : loginHref

  function handlePasswordKeyState(event: KeyboardEvent<HTMLInputElement>) {
    if (typeof event.getModifierState === "function") {
      setCapsLockOn(event.getModifierState("CapsLock"))
    }
  }

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const email = emailValue.trim()
    const password = passwordValue
    const name = nameValue.trim()

    if (mode === "register" && password !== confirmValue) {
      setNote({ kind: "error", text: "Hai mật khẩu chưa khớp nhau. Vui lòng nhập lại." })
      return
    }

    setLoading(true)
    setNote(null)

    const rawNext =
      nextParam ??
      (typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("next")
        : null)
    const nextTarget = getSafeRedirect(rawNext)

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (supabaseUrl && supabaseKey) {
      try {
        const supabase = createClient()
        if (mode === "login") {
          const { error } = await supabase.auth.signInWithPassword({ email, password })
          if (error) {
            setNote({ kind: "error", text: translateAuthError(error.message) })
            setLoading(false)
            return
          }
          localStorage.setItem("sota_user_name", email.split("@")[0] || "Khách Sota")
          router.push(nextTarget)
          router.refresh()
          return
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { display_name: name } },
        })
        if (error) {
          setNote({ kind: "error", text: translateAuthError(error.message) })
          setLoading(false)
          return
        }
        if (data.session) {
          localStorage.setItem("sota_user_name", name || email.split("@")[0] || "Khách Sota")
          router.push(nextTarget)
          router.refresh()
          return
        }
        setNote({
          kind: "success",
          text: "Tài khoản đã được tạo. Vui lòng kiểm tra hộp thư email để xác nhận trước khi đăng nhập.",
        })
        setLoading(false)
        return
      } catch {
        setNote({
          kind: "error",
          text: "Chưa thể kết nối máy chủ xác thực. Vui lòng thử lại sau ít giây.",
        })
        setLoading(false)
        return
      }
    }

    const fallbackName = name || email.split("@")[0] || "Khách Sota"
    localStorage.setItem("sota_user_name", fallbackName)
    setNote({
      kind: "success",
      text:
        mode === "login"
          ? "Đăng nhập thành công (chế độ thử nghiệm). Đang chuyển hướng…"
          : "Đăng ký thành công (chế độ thử nghiệm). Đang chuyển hướng…",
    })
    setTimeout(() => {
      router.push(nextTarget)
      router.refresh()
    }, 500)
  }

  return (
    <section className="sota-auth-shell" aria-label={copy.title}>
      <AuthShowcase mode={mode} previewName={nameValue} previewEmail={emailValue} />

      <div className="sota-auth-panel">
        <div className="sota-auth-inner">
          <div className="sota-auth-header">
            <nav className="sota-auth-tabs" aria-label="Chuyển đổi biểu mẫu tài khoản">
              <Link
                href={loginHref}
                aria-current={mode === "login" ? "page" : undefined}
                className="sota-auth-tab"
              >
                01 · Đăng nhập
              </Link>
              <Link
                href={registerHref}
                aria-current={mode === "register" ? "page" : undefined}
                className="sota-auth-tab"
              >
                02 · Đăng ký mới
              </Link>
            </nav>

            <motion.h1
              key={mode}
              className="sota-auth-title"
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              {copy.title}
            </motion.h1>
            <p className="sota-auth-lead">{copy.lead}</p>
          </div>

          <form onSubmit={send} className="mt-7 grid gap-4" aria-busy={loading}>
            {mode === "register" && (
              <div>
                <label htmlFor="auth-name" className="sota-auth-field-label">
                  Họ và tên
                </label>
                <div className="relative mt-1.5">
                  <UserRound
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone-500"
                  />
                  <input
                    id="auth-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Nguyễn Minh Khôi"
                    value={nameValue}
                    onChange={(e) => setNameValue(e.target.value)}
                    className="sota-auth-input ps-10 pe-4"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="sota-auth-field-label">
                Địa chỉ Email
              </label>
              <div className="relative mt-1.5">
                <AtSign
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone-500"
                />
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="ten.ban@example.com"
                  value={emailValue}
                  onChange={(e) => setEmailValue(e.target.value)}
                  className="sota-auth-input ps-10 pe-4"
                />
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="auth-password" className="sota-auth-field-label">
                  {mode === "register" ? "Mật khẩu (tối thiểu 8 ký tự)" : "Mật khẩu"}
                </label>
                {mode === "login" && (
                  <Link
                    href="/quen-mat-khau"
                    className="font-mono text-[11px] font-semibold uppercase tracking-wider text-stone-600 underline underline-offset-4 hover:text-[#eb0400]"
                  >
                    Quên mật khẩu?
                  </Link>
                )}
              </div>
              <div className="relative mt-1.5">
                <Lock
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone-500"
                />
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  placeholder="••••••••"
                  value={passwordValue}
                  onChange={(e) => setPasswordValue(e.target.value)}
                  onKeyUp={handlePasswordKeyState}
                  onKeyDown={handlePasswordKeyState}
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

              {capsLockOn && (
                <p className="mt-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-700">
                  Cảnh báo: Đang bật phím Caps Lock
                </p>
              )}

              {mode === "register" && passwordValue.length > 0 && (
                <div className="mt-2" aria-live="polite">
                  <div className="grid grid-cols-4 gap-1">
                    {METER_SLOTS.map((slot, idx) => (
                      <span
                        key={slot}
                        className="h-1 transition-colors"
                        style={{
                          backgroundColor:
                            idx < strength.score
                              ? STRENGTH_COLORS[strength.score]
                              : "#e5e5e5",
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

            {mode === "register" && (
              <div>
                <label htmlFor="auth-confirm" className="sota-auth-field-label">
                  Nhập lại mật khẩu
                </label>
                <div className="relative mt-1.5">
                  <Lock
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone-500"
                  />
                  <input
                    id="auth-confirm"
                    name="confirm"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={confirmValue}
                    onChange={(e) => setConfirmValue(e.target.value)}
                    className="sota-auth-input ps-10 pe-4"
                  />
                </div>
                {passwordsMismatch && (
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[#eb0400]">
                    Mật khẩu xác nhận chưa trùng khớp
                  </p>
                )}
              </div>
            )}

            <AnimatePresence mode="wait">
              {note && (
                <motion.p
                  key={note.text}
                  initial={reduceMotion ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  role={note.kind === "error" ? "alert" : "status"}
                  className={note.kind === "error" ? "sota-auth-alert" : "sota-auth-success"}
                >
                  {note.text}
                </motion.p>
              )}
            </AnimatePresence>

            <button type="submit" disabled={loading} className="sota-auth-btn-primary mt-1">
              <span>{loading ? "Đang xử lý…" : copy.cta}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-6 text-sm text-stone-600">
            {copy.switchPrompt}{" "}
            <Link
              href={switchHref}
              className="font-semibold text-black underline underline-offset-4 hover:text-[#eb0400]"
            >
              {copy.switchLabel}
            </Link>
          </p>

          <div className="sota-auth-ledger" aria-label="Quyền lợi hội viên Sota">
            <div>
              <p className="sota-auth-ledger-num">01 / VÉ QR</p>
              <p className="sota-auth-ledger-text">Xuất trình vé điện tử tại cổng bảo tàng</p>
            </div>
            <div>
              <p className="sota-auth-ledger-num">02 / 6 ĐƠN VỊ</p>
              <p className="sota-auth-ledger-text">Dùng chung một hồ sơ trên toàn cụm</p>
            </div>
            <div>
              <p className="sota-auth-ledger-num">03 / LƯU NIỆM</p>
              <p className="sota-auth-ledger-text">Theo dõi hóa đơn và tiến độ giao hàng</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
