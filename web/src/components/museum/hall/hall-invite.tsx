import { ArrowRight, Box } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { bays, stops } from "./hall-plan"
import { HallWall } from "./hall-wall"
import "./museum-hall.css"

/** The way into the 3D hall from other pages. */
export function HallInvite() {
  const galleryWorks = stops.filter((stop) => stop.bay >= 0)
  const featured = galleryWorks.slice(0, 3)

  return (
    <section className="sota-hall-intro sota-hall-invite" aria-labelledby="hall-invite-title">
      <HallWall />
      <div className="gallery-wrap sota-hall-invite__copy">
        <div className="sota-hall-invite__lead">
          <p className="sota-hall-invite__eyebrow">KHÔNG GIAN 3D TRỰC TIẾP</p>
          <h2 id="hall-invite-title">Đi bộ qua cả sáu bảo tàng</h2>
          <p>
            Sảnh Sota treo {galleryWorks.length} hiện vật nổi tiếng nhất trong {bays.length} gian.
            Bạn tự đi, tự dừng, tự đọc chú thích ngay trên trình duyệt.
          </p>
          <dl className="sota-hall-invite__facts">
            <div>
              <dt>Không gian</dt>
              <dd>{bays.length} gian trưng bày</dd>
            </div>
            <div>
              <dt>Hiện vật</dt>
              <dd>{galleryWorks.length} tác phẩm tiêu biểu</dd>
            </div>
            <div>
              <dt>Trải nghiệm</dt>
              <dd>Đi bộ tương tác 3D</dd>
            </div>
          </dl>
        </div>

        <div className="sota-hall-invite__side">
          <ul className="sota-hall-invite__thumbs" aria-hidden="true">
            {featured.map((work) => (
              <li key={work.id}>
                <Image src={work.image} alt="" fill sizes="120px" />
              </li>
            ))}
          </ul>
          <div className="sota-hall-invite__actions">
            <Link href="/tham-quan" className="gallery-action">
              <Box size={18} aria-hidden="true" /> Vào sảnh 3D
            </Link>
            <Link href="/tham-quan#danh-sach" className="sota-hall-invite__link">
              Xem danh mục hiện vật <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
