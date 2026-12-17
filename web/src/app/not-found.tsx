import { ArrowLeft, Compass, ShoppingBag } from "lucide-react"
import Link from "next/link"

export const metadata = {
  title: "Không tìm thấy trang (404)",
}

export default function NotFound() {
  return (
    <section
      className="gallery-page flex min-h-[70vh] items-center py-12 sm:py-20"
      aria-labelledby="not-found-title"
    >
      <div className="gallery-wrap">
        <div className="gallery-sheet mx-auto max-w-3xl p-7 sm:p-12">
          <p className="gallery-kicker text-[#c81e1e]">404 · Không tìm thấy trang</p>
          <h1 id="not-found-title" className="gallery-title mt-3 !text-[clamp(2.4rem,5vw,4.6rem)]">
            Phòng trưng bày này <em>không tồn tại.</em>
          </h1>
          <p className="gallery-lead mt-4 max-w-xl text-stone-600">
            Liên kết bạn vừa mở có thể đã thay đổi vị trí hoặc không còn hiệu lực. Bạn có thể quay
            về sảnh chính hoặc tiếp tục khám phá bộ sưu tập Smithsonian.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/" className="gallery-action">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Về trang chủ
            </Link>
            <Link href="/kham-pha" className="gallery-action gallery-action-muted">
              <Compass className="size-4" aria-hidden="true" />
              Khám phá bảo tàng
            </Link>
            <Link href="/cua-hang" className="gallery-action gallery-action-muted">
              <ShoppingBag className="size-4" aria-hidden="true" />
              Cửa hàng lưu niệm
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
