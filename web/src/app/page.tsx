import Image from "next/image"
import { GalleryWalkthroughHero } from "@/components/home/intro/gallery-walkthrough-hero"
import { PfFrontSection } from "@/components/home/pf-front-section"
import { PfReviewsSection } from "@/components/home/pf-reviews-section"
import { PfVisitorReviews } from "@/components/home/pf-visitor-reviews"
import { Pf3dFeature } from "@/components/home/pf-3d-feature"
import { MuseumMapGL } from "@/components/home/museum-map-gl"

export default function Home() {
  return (
    <>
      {/* ════════════════════════════════════════════════════════
          MỞ ĐẦU — 3D gallery walkthrough
      ════════════════════════════════════════════════════════ */}
      <GalleryWalkthroughHero />

      {/* ════════════════════════════════════════════════════════
          PITCHFORK FRONT SECTION (prototype — chưa adapt)
      ════════════════════════════════════════════════════════ */}
      <PfFrontSection />
      <PfReviewsSection />
      <PfVisitorReviews />
      <Pf3dFeature />

      {/* ════════════════════════════════════════════════════════
          MUSEUMS — Interactive map
      ════════════════════════════════════════════════════════ */}
      <MuseumMapGL />

      {/* ════════════════════════════════════════════════════════
          ACCELERATOR — Benefits / Features
      ════════════════════════════════════════════════════════ */}
      <section className="bg-water-deep relative py-24 px-6 overflow-hidden">
        {/* ghost painting */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.09]">
          <Image src="/fossil-hall.webp" alt="" fill className="object-cover object-top" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#060d19]/80 via-transparent to-[#060d19]/80" />

        <div className="relative z-10 mx-auto max-w-6xl">
          <p className="text-center font-mono text-[0.65rem] tracking-[0.3em] text-[#d4af37]/70 uppercase mb-2">
            Sota
          </p>
          <h2 className="text-center font-heading text-4xl md:text-5xl font-light text-white mb-4 leading-tight">
            Trải nghiệm <em>toàn diện</em>
          </h2>
          <p className="text-center text-stone-500 text-sm mb-16 max-w-md mx-auto leading-relaxed">
            Khám phá văn hoá và nghệ thuật nhân loại theo cách của bạn — miễn phí, không giới hạn.
          </p>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                label: "Miễn phí vào cửa",
                desc: "Truy cập toàn bộ 6 bảo tàng Smithsonian không giới hạn, bất kỳ lúc nào.",
                badge: "Free admission",
              },
              {
                label: "Cộng đồng toàn cầu",
                desc: "Kết nối với hàng triệu người yêu nghệ thuật và lịch sử trên toàn thế giới.",
                badge: "Global network",
              },
              {
                label: "Nghiên cứu chuyên sâu",
                desc: "Tiếp cận 37+ tiêu bản 3D độc quyền và tài liệu hướng dẫn từ chuyên gia.",
                badge: "Expert research",
              },
            ].map((b) => (
              <div
                key={b.label}
                className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-6 flex flex-col gap-4"
              >
                <span className="font-mono text-[0.55rem] tracking-widest uppercase text-[#d4af37]/60 border border-[#d4af37]/20 rounded-full px-2 py-0.5 w-fit">
                  {b.badge}
                </span>
                <h3 className="font-heading text-xl font-light text-white">{b.label}</h3>
                <p className="text-sm text-stone-400 leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>

          <p className="text-center text-stone-500 text-xs font-mono mt-14 tracking-wide">
            Tham quan tại{" "}
            <strong className="text-stone-300">Washington D.C.</strong>
            {" "}· Mở cửa 10:00 — 17:30 hàng ngày
          </p>
        </div>
      </section>

    </>
  )
}
