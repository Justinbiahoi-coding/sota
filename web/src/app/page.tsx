import { EarthTimeline } from "@/components/home/earth-timeline"
import { ExhibitionPanels } from "@/components/home/exhibition-panels"
import { MuseumEntrance } from "@/components/home/museum-entrance"
import { ObjectOfTheDay } from "@/components/home/object-of-the-day"
import { HallInvite } from "@/components/museum/hall/hall-invite"
import { MuseumDirectory } from "@/components/museum/museum-directory"
import { MuseumQuiz } from "@/components/museum/museum-quiz"
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import "./museum-editorial.css"

export default function Home() {
  return (
    <>
      <MuseumEntrance />
      <MuseumDirectory />
      <HallInvite />

      <section className="wrap gallery-wrap sota-today" aria-labelledby="today-title">
        <div className="sota-section-heading">
          <h2 id="today-title">Hôm nay ở Sota</h2>
          <Link href="/kham-pha#mot-ngay" className="sota-link">
            Lên lịch một ngày trên Mall <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <ObjectOfTheDay />
      </section>

      <EarthTimeline />
      <MuseumQuiz />

      <section
        className="wrap gallery-wrap sota-editorial-section"
        id="trien-lam"
        aria-labelledby="exhibitions-title"
      >
        <div className="sota-section-heading">
          <h2 id="exhibitions-title">Triển lãm</h2>
          <Link href="/kham-pha" className="sota-link">
            Khám phá các bảo tàng <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <ExhibitionPanels />
      </section>

      <section className="sota-home-outro" aria-labelledby="next-visit">
        <div className="gallery-wrap">
          <div>
            <h2 id="next-visit">
              Hẹn gặp tại <em>Smithsonian.</em>
            </h2>
            <p>Chọn khung giờ tham quan hoặc xem trước các hiện vật từ xa.</p>
          </div>
          <div className="sota-home-actions">
            <Link href="/dat-ve" className="gallery-action">
              Đặt vé tham quan <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/tham-quan" className="sota-link">
              Đi bộ trong sảnh 3D <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
