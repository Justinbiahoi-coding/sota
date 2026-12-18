"use client"

import { useEffect } from "react"
import "./globals.css"
import "./gallery-commerce.css"

/** Replaces the root layout when it fails, so it brings its own document, styles and copy. */
export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="vi">
      <body className="flex min-h-screen items-center bg-white antialiased">
        <title>Sự cố hiển thị · Sota</title>
        <main className="gallery-page w-full py-12 sm:py-20" aria-labelledby="global-error-title">
          <div className="gallery-wrap">
            <div
              role="alert"
              className="gallery-sheet mx-auto max-w-2xl border-l-4 border-l-[#c81e1e] p-7 sm:p-12"
            >
              <p className="gallery-kicker text-[#c81e1e]">Sota · Space of the Art</p>
              <h1
                id="global-error-title"
                className="gallery-title mt-3 !text-[clamp(2.1rem,4.5vw,3.8rem)]"
              >
                Trang chưa mở được.
              </h1>
              <p className="gallery-lead mt-4 text-stone-600">
                Khung trang của Sota gặp sự cố khi tải. Vé đã đặt và giỏ hàng trên thiết bị này vẫn
                được giữ nguyên.
              </p>
              {error.digest && (
                <p className="mt-4 font-mono text-xs text-stone-500">
                  Mã tham chiếu: {error.digest}
                </p>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button type="button" onClick={() => retry()} className="gallery-action">
                  Thử tải lại
                </button>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the client router lives in the layout that just failed, so go home with a full page load */}
                <a href="/" className="gallery-action gallery-action-muted">
                  Về trang chủ
                </a>
              </div>
            </div>
          </div>
        </main>
      </body>
    </html>
  )
}
