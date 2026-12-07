"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { ArrowLeft, ArrowRight, AtSign, CheckCircle2 } from "lucide-react"
import { AuthShowcase } from "@/components/auth/auth-showcase"
import { translateAuthError } from "@/lib/auth-errors"
import { createClient } from "@/lib/supabase/client"
import "@/components/auth/auth-editorial.css"

export default function Page() {
  const reduceMotion = useReducedMotion()
  const [email, setEmail] = useState("")
  const [note, setNote] = useState("")
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const send = async (e: FormEvent) => {
    e.preventDefault()
    const cleanEmail = email.trim()
    setLoading(true)
    setNote("")
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${location.origin}/dat-lai-mat-khau`,
      })
      setLoading(false)
      if (error) {
        setNote(translateAuthError(error.message))
        return
      }
      setSent(true)
    } catch {
      setLoading(false)
      setNote("Không thể gửi yêu cầu khôi phục mật khẩu lúc này. Vui lòng thử lại.")
    }
  }

  return (
    <section className="sota-auth-shell" aria-label="Quên mật khẩu">
      <AuthShowcase mode="recovery" previewName="" previewEmail={email} />

      <div className="sota-auth-panel">
        <div className="sota-auth-inner">
          <div className="sota-auth-header">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#eb0400]">
              Khôi phục truy cập · Bảo mật Sota
            </p>
            <motion.h1
              className="sota-auth-title mt-3"
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              Quên mật khẩu.
            </motion.h1>
            <p className="sota-auth-lead">
              Nhập địa chỉ email đã đăng ký với hệ thống Sota để nhận liên kết đặt lại mật khẩu mới.
            </p>
          </div>

          {sent ? (
            <motion.div
              className="sota-auth-success mt-7 flex items-start gap-3"
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-black" aria-hidden="true" />
              <div>
                <p className="font-semibold text-black">Đã gửi liên kết khôi phục</p>
                <p className="mt-1 text-sm text-stone-700">
                  Email đặt lại đã được gửi đến <strong className="text-black">{email}</strong>.
                  Vui lòng kiểm tra hộp thư (kể cả thư mục spam) trong vòng 15 phút.
                </p>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={send} className="mt-7 grid gap-4" aria-busy={loading}>
              <div>
                <label htmlFor="recover-email" className="sota-auth-field-label">
                  Email tài khoản
                </label>
                <div className="relative mt-1.5">
                  <AtSign
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone-500"
                  />
                  <input
                    id="recover-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="ten.ban@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="sota-auth-input ps-10 pe-4"
                  />
                </div>
              </div>

              {note && (
                <p role="alert" className="sota-auth-alert">
                  {note}
                </p>
              )}

              <button type="submit" disabled={loading} className="sota-auth-btn-primary mt-1">
                <span>{loading ? "Đang gửi liên kết…" : "Gửi liên kết đặt lại"}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </form>
          )}

          <div className="mt-7 border-t border-[#e5e5e5] pt-5">
            <Link
              href="/dang-nhap"
              className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-black hover:text-[#eb0400]"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Quay lại đăng nhập
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
