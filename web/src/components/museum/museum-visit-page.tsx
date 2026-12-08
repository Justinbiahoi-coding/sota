import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import { VisitHours } from "@/components/site/visit-facts"
import type { FeaturedMuseum } from "@/lib/museum-visit"
import { MuseumFilmPlayer, type MuseumFilm } from "./museum-film"

type Story = {
  id: string
  title: string
  description: string
  image: string
  alt: string
  href: string
}

export function MuseumVisitPage({ museum, film, stories }: {
  museum: FeaturedMuseum
  film: MuseumFilm
  stories: Story[]
}) {
  return (
    <div className="gallery-page museum-editorial" data-museum={museum.slug}>
      <div className="sota-museum-opening">
      <header className="gallery-wrap sota-museum-hero">
        <div className="gallery-enter" data-enter>
          <Link href="/kham-pha#danh-ba" className="sota-link"><ArrowLeft size={16} aria-hidden="true" /> Danh sách bảo tàng</Link>
          <h1 className="gallery-title">Bảo tàng {museum.name}</h1>
          <p className="gallery-lead">{museum.subject}</p>
          <div className="sota-home-actions">
            {museum.slug === "hang-khong-vu-tru" &&
              <Link href={"/dat-ve?museum=" + museum.slug} className="gallery-action">Đặt vé theo giờ <ArrowRight size={17} aria-hidden="true" /></Link>}
            <Link href={museum.tour} className={museum.slug === "lich-su-tu-nhien" ? "gallery-action" : "sota-link"}>
              Mở phòng 3D <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <MuseumFilmPlayer film={film} />
      </header>
      </div>
      <section className="sota-visit-details" id="thong-tin-tham-quan" aria-label="Thông tin tham quan">
        <dl className="gallery-wrap">
          <div><dt className="sota-meta">Giờ Washington, D.C.</dt><dd><VisitHours museum={museum} /></dd></div>
          <div><dt className="sota-meta">Vào cửa</dt><dd>{museum.entry}</dd></div>
          <div><dt className="sota-meta">Lối vào</dt><dd>{museum.entrance}</dd></div>
        </dl>
      </section>
      <section id="trien-lam" className="gallery-wrap sota-editorial-section" aria-labelledby="museum-exhibition-title">
        <div className="sota-section-heading">
          <h2 id="museum-exhibition-title">Triển lãm tiêu biểu</h2>
          <a href={museum.official} className="sota-link">Thông tin chính thức <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
        <div className="grid gap-12 lg:gap-20">
          {stories.map((story) => (
            <article id={story.id} key={story.id} className="sota-story-spread">
              <div className="sota-editorial-image">
                <Image src={story.image} alt={story.alt} fill sizes="(min-width: 768px) 54vw, 92vw" />
              </div>
              <div>
                <h3>{story.title}</h3>
                <p>{story.description}</p>
                <a href={story.href} className="sota-link mt-3">Xem triển lãm <ArrowUpRight size={17} aria-hidden="true" /></a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
