import { museumGuides } from "@/lib/museum-guides"
import type { MuseumVisit } from "@/lib/museum-visit"
import { Accessibility, ArrowRight, TrainFront } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import "./museum-guide.css"

export function MuseumGuide({ museum }: { museum: MuseumVisit }) {
  const { highlights, routes, tips, access, metro } = museumGuides[museum.slug]
  return (
    <section
      id="cam-nang"
      className="gallery-wrap sota-editorial-section sota-guide"
      aria-labelledby="guide-title"
    >
      <div className="sota-section-heading">
        <h2 id="guide-title">Cẩm nang tham quan</h2>
        <Link href="/kham-pha#mot-ngay" className="sota-link">
          Ghép vào một ngày <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <section aria-labelledby="guide-highlights">
        <h3 id="guide-highlights" className="sota-guide__title">
          Không thể bỏ lỡ
        </h3>
        <ol className="sota-guide__highlights" data-reveal="group">
          {highlights.map((item) => (
            <li key={item.name}>
              <div className="sota-guide__photo">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 960px) 30vw, (min-width: 640px) 45vw, 92vw"
                />
              </div>
              <p className="sota-guide__place">{item.place}</p>
              <h4>{item.name}</h4>
              <p className="sota-guide__year">{item.year}</p>
              <p>{item.text}</p>
              {item.model && (
                <Link href={`${museum.tour}#${item.model}`} className="sota-link">
                  Xem 3D<span className="sr-only"> {item.name}</span>{" "}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="guide-routes">
        <h3 id="guide-routes" className="sota-guide__title">
          Bạn có bao nhiêu thời gian?
        </h3>
        <div className="sota-guide__routes" data-reveal="group">
          {routes.map(({ minutes, title, stops }) => (
            <section key={minutes} aria-label={`Lộ trình ${minutes} phút`}>
              <p className="sota-guide__minutes">
                <strong>{minutes}</strong> phút
              </p>
              <h4>{title}</h4>
              <ol>
                {stops.map((stop) => (
                  <li key={stop}>{stop}</li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </section>

      <section aria-labelledby="guide-tips">
        <h3 id="guide-tips" className="sota-guide__title">
          Trước khi đi
        </h3>
        <div className="sota-guide__practical" data-reveal>
          <dl>
            {tips.map(({ title, text }) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
          <div>
            <h4>
              <TrainFront size={18} aria-hidden="true" /> Metro: {metro.station}
            </h4>
            <p>{metro.text} Không có bãi đỗ xe công cộng của bảo tàng.</p>
            <h4>
              <Accessibility size={18} aria-hidden="true" /> Tiếp cận và tiện ích
            </h4>
            <ul>
              {access.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="sota-guide__notice">
          Vị trí hiện vật và tiện ích có thể thay đổi.{" "}
          <a href={museum.official}>Kiểm tra trang chính thức</a> trước ngày đi.
        </p>
      </section>
    </section>
  )
}
