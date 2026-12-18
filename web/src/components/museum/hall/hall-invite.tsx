import { Box } from "lucide-react"
import Link from "next/link"
import { bays, stops } from "./hall-plan"
import { HallWall } from "./hall-wall"
import "./museum-hall.css"

/** The way into the 3D hall from other pages. */
export function HallInvite() {
  return (
    <section className="sota-hall-intro sota-hall-invite" aria-labelledby="hall-invite-title">
      <HallWall />
      <div className="gallery-wrap sota-hall-invite__copy">
        <div>
          <h2 id="hall-invite-title">Đi bộ qua cả sáu bảo tàng</h2>
          <p>
            Sảnh Sota treo {stops.filter((stop) => stop.bay >= 0).length} hiện vật nổi tiếng nhất
            trong {bays.length} gian. Bạn tự đi, tự dừng, tự đọc chú thích.
          </p>
        </div>
        <Link href="/tham-quan" className="gallery-action">
          <Box size={18} aria-hidden="true" /> Vào sảnh 3D
        </Link>
      </div>
    </section>
  )
}
