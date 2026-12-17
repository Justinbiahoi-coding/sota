import { MuseumDirectory } from "@/components/museum/museum-directory"
import { museumVisits } from "@/lib/museum-visit"
import { ArrowUpRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import "../museum-editorial.css"

export const metadata = { title: "Khám phá các bảo tàng" }

export default function KhamPhaPage() {
  return (
    <div className="gallery-page museum-editorial">
      <MuseumDirectory standalone />

      <section
        className="sota-editorial-section sota-section-surface"
        id="phong-trung-bay-3d"
        aria-labelledby="tours-title"
      >
        <div className="gallery-wrap">
          <div className="sota-section-heading">
            <h2 id="tours-title">Hiện vật 3D</h2>
          </div>
          <div className="sota-tour-grid">
            {[
              { museum: museumVisits[0], image: "/nhm/04.webp" },
              { museum: museumVisits[1], image: "/air-space/discovery-preview.webp" },
            ].map(({ museum, image }) => (
              <article key={museum.slug}>
                <Link href={museum.tour} className="sota-editorial-card">
                  <div className="sota-editorial-image">
                    <Image src={image} alt="" fill sizes="(min-width: 768px) 48vw, 90vw" />
                  </div>
                  <div className="sota-editorial-card-copy">
                    <h3>{museum.name}</h3>
                    <p>Xem bộ sưu tập</p>
                    <ArrowUpRight className="sota-card-arrow" size={20} aria-hidden="true" />
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
