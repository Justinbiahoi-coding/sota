import { VisitHours } from "@/components/site/visit-facts"
import { type MuseumVisit, museumPhotographs } from "@/lib/museum-visit"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { type MuseumFilm, MuseumFilmPlayer } from "./museum-film"
import { MuseumSouvenirStrip } from "./museum-souvenir-strip"

type Story = {
  id: string
  title: string
  description: string
  image: string
  alt: string
  href: string
}

type HeroPhoto = {
  src: string
  alt: string
  caption?: string
}

export function MuseumVisitPage({
  museum,
  film,
  heroPhoto,
  stories,
}: {
  museum: MuseumVisit
  film?: MuseumFilm
  heroPhoto?: HeroPhoto
  stories: Story[]
}) {
  const isTimedEntry = "timedEntry" in museum && museum.timedEntry
  const tourHref = "tour" in museum ? museum.tour : undefined
  const headingTitle =
    museum.name.startsWith("Bảo tàng") || museum.name.startsWith("Phòng tranh")
      ? museum.name
      : `Bảo tàng ${museum.name}`
  const fallbackPhoto = museumPhotographs[museum.slug]
  const photo = heroPhoto ?? fallbackPhoto

  return (
    <div className="gallery-page museum-editorial" data-museum={museum.slug}>
      <div className="sota-museum-opening">
        <header className="gallery-wrap sota-museum-hero">
          <div className="gallery-enter" data-enter>
            <Link href="/kham-pha#danh-ba" className="sota-link">
              <ArrowLeft size={16} aria-hidden="true" /> Danh sách bảo tàng
            </Link>
            <h1 className="gallery-title">{headingTitle}</h1>
            <p className="gallery-lead">{museum.subject}</p>
            <div className="sota-home-actions">
              {isTimedEntry ? (
                <Link href={"/dat-ve?museum=" + museum.slug} className="gallery-action">
                  Đặt vé theo giờ <ArrowRight size={17} aria-hidden="true" />
                </Link>
              ) : !tourHref ? (
                <Link href={"/dat-ve?museum=" + museum.slug} className="gallery-action">
                  Lên lịch tham quan <ArrowRight size={17} aria-hidden="true" />
                </Link>
              ) : null}
              {tourHref ? (
                <Link
                  href={tourHref}
                  className={museum.slug === "lich-su-tu-nhien" ? "gallery-action" : "sota-link"}
                >
                  Mở phòng 3D <ArrowRight size={17} aria-hidden="true" />
                </Link>
              ) : (
                <Link href={"/cua-hang?museum=" + museum.slug} className="sota-link">
                  Quà lưu niệm bảo tàng <ArrowRight size={17} aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
          {film ? (
            <MuseumFilmPlayer film={film} />
          ) : (
            <figure className="sota-museum-film">
              <div className="sota-museum-hero-photo">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 768px) 52vw, 92vw"
                  preload
                />
              </div>
              <figcaption>
                <span>{heroPhoto?.caption ?? museum.nameEn}</span>
                <span className="font-mono text-xs opacity-80">{museum.entrance}</span>
              </figcaption>
            </figure>
          )}
        </header>
      </div>
      <section
        className="sota-visit-details"
        id="thong-tin-tham-quan"
        aria-label="Thông tin tham quan"
      >
        <dl className="gallery-wrap">
          <div>
            <dt className="sota-meta">Giờ Washington, D.C.</dt>
            <dd>
              <VisitHours museum={museum} />
            </dd>
          </div>
          <div>
            <dt className="sota-meta">Vào cửa</dt>
            <dd>{museum.entry}</dd>
          </div>
          <div>
            <dt className="sota-meta">Lối vào</dt>
            <dd>{museum.entrance}</dd>
          </div>
        </dl>
      </section>
      <section
        id="trien-lam"
        className="gallery-wrap sota-editorial-section"
        aria-labelledby="museum-exhibition-title"
      >
        <div className="sota-section-heading">
          <h2 id="museum-exhibition-title">Triển lãm tiêu biểu</h2>
          <a href={museum.official} className="sota-link">
            Thông tin chính thức <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
        <div className="grid gap-12 lg:gap-20">
          {stories.map((story) => (
            <article id={story.id} key={story.id} className="sota-story-spread">
              <div className="sota-editorial-image">
                <Image
                  src={story.image}
                  alt={story.alt}
                  fill
                  sizes="(min-width: 768px) 54vw, 92vw"
                />
              </div>
              <div>
                <h3>{story.title}</h3>
                <p>{story.description}</p>
                <a href={story.href} className="sota-link mt-3">
                  Xem triển lãm <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
      <MuseumSouvenirStrip museumSlug={museum.slug} museumName={museum.name} />
    </div>
  )
}
