"use client"

import { ArrowLeft, RotateCcw } from "lucide-react"
import Link from "next/link"
import { useEffect } from "react"

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <section
      className="gallery-page flex min-h-[70vh] items-center py-12 sm:py-20"
      aria-labelledby="error-page-title"
    >
      <div className="gallery-wrap">
        <div
          role="alert"
          className="gallery-sheet mx-auto max-w-2xl border-l-4 border-l-[#c81e1e] p-7 sm:p-12"
        >
          <p className="gallery-kicker text-[#c81e1e]">Sự cố hiển thị</p>
          <h1
            id="error-page-title"
            className="gallery-title mt-3 !text-[clamp(2.1rem,4.5vw,3.8rem)]"
          >
            Đã có sự cố khi hiển thị trang.
          </h1>
          <p className="gallery-lead mt-4 text-stone-600">
            Hệ thống tạm thời gặp gián đoạn khi tải nội dung. Bạn có thể tải lại trang này hoặc quay
            về trang chủ.
          </p>
          {error.digest && (
            <p className="mt-4 font-mono text-xs text-stone-500">Mã tham chiếu: {error.digest}</p>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button type="button" onClick={reset} className="gallery-action">
              <RotateCcw className="size-4" aria-hidden="true" />
              Thử tải lại
            </button>
            <Link href="/" className="gallery-action gallery-action-muted">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
