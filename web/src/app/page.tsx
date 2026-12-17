import { MuseumEntrance } from "@/components/home/museum-entrance"
import { MuseumDirectory } from "@/components/museum/museum-directory"
import { museumVisits } from "@/lib/museum-visit"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import "./museum-editorial.css"

const [naturalHistory, airAndSpace] = museumVisits

const exhibitions = [
  {
    title: "Hóa thạch và lịch sử sự sống",
    label: "Lịch sử Tự nhiên",
    description: "Đi qua các kỷ địa chất, từ những sinh vật biển cổ đại đến thời đại khủng long.",
    image: "/nhm/01.webp",
    href: naturalHistory.detail + "#trien-lam",
  },
  {
    title: "Chuyến bay đầu tiên",
    label: "Hàng không và Vũ trụ",
    description: "Trở lại khoảnh khắc chiếc Wright Flyer rời mặt đất năm 1903.",
    image: "/air-space/first-flight.webp",
    href: airAndSpace.detail + "#trien-lam",
  },
  {
    title: "Hành trình đến Mặt Trăng",
    label: "Hàng không và Vũ trụ",
    description: "Theo dấu Apollo 11 qua những hiện vật của chương trình đổ bộ.",
    image: "/air-space/eagle-return.webp",
    href: airAndSpace.detail + "#apollo-11",
  },
]

const highlights = [
  {
    name: "Voi ma mút lông mịn",
    period: "Kỷ Pleistocene",
    image: "/nhm/05.webp",
    href: naturalHistory.tour + "#mammoth",
  },
  {
    name: "Khoang chỉ huy Columbia",
    period: "Apollo 11 · 1969",
    image: "/air-space/columbia-preview.webp",
    href: airAndSpace.tour + "#columbia",
  },
  {
    name: "Hóa thạch bọ ba thùy",
    period: "Đại Cổ Sinh",
    image: "/nhm/02.webp",
    href: naturalHistory.detail + "#deep-time",
  },
]

export default function Home() {
  return (
    <>
      <MuseumEntrance />
      <MuseumDirectory />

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
        <div className="sota-exhibition-grid">
          {exhibitions.map((item) => (
            <article className="sota-exhibition" key={item.title}>
              <Link href={item.href} className="sota-editorial-card">
                <div className="sota-editorial-image">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="(min-width: 960px) 54vw, (min-width: 640px) 48vw, 92vw"
                  />
                </div>
                <div className="sota-editorial-card-copy">
                  <p className="sota-meta">{item.label}</p>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <ArrowUpRight className="sota-card-arrow" size={20} aria-hidden="true" />
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section
        className="sota-editorial-section sota-section-surface"
        aria-labelledby="objects-title"
      >
        <div className="wrap gallery-wrap">
          <div className="sota-section-heading">
            <h2 id="objects-title">Hiện vật tiêu biểu</h2>
          </div>
          <div className="sota-object-grid">
            {highlights.map((item) => (
              <article key={item.name}>
                <Link href={item.href} className="sota-editorial-card">
                  <div className="sota-editorial-image">
                    <Image src={item.image} alt="" fill sizes="(min-width: 768px) 30vw, 92vw" />
                  </div>
                  <div className="sota-editorial-card-copy">
                    <p className="sota-meta">{item.period}</p>
                    <h3>{item.name}</h3>
                    <ArrowUpRight className="sota-card-arrow" size={20} aria-hidden="true" />
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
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
            <Link href="/kham-pha#phong-trung-bay-3d" className="sota-link">
              Xem hiện vật 3D <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
