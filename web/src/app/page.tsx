import { GalleryWalkthroughHero } from "@/components/home/intro/gallery-walkthrough-hero"
import { MuseumMapGL } from "@/components/home/museum-map-gl"
import { Pf3dFeature } from "@/components/home/pf-3d-feature"
import { PfFrontSection } from "@/components/home/pf-front-section"
import { PfReviewsSection } from "@/components/home/pf-reviews-section"
import { PfShopReviews } from "@/components/home/pf-shop-reviews"
import { PfVisitorReviews } from "@/components/home/pf-visitor-reviews"
import { PageFrame } from "@/components/site/page-frame"
import Image from "next/image"

export default function Home() {
  return (
    <>
      {/* ════════════════════════════════════════════════════════
          MỞ ĐẦU — 3D gallery walkthrough
      ════════════════════════════════════════════════════════ */}
      <GalleryWalkthroughHero />

      {/* ════════════════════════════════════════════════════════
          KHUNG TRANH — bao từ promo bar đến Trải nghiệm toàn diện
      ════════════════════════════════════════════════════════ */}
      <PageFrame>
        <PfFrontSection />
        <PfReviewsSection />
        <PfVisitorReviews />
        <Pf3dFeature />
        <PfShopReviews />

        {/* ════════════════════════════════════════════════════════
          MUSEUMS — Interactive map
      ════════════════════════════════════════════════════════ */}
        <MuseumMapGL />

        {/* ════════════════════════════════════════════════════════
          ACCELERATOR — Benefits / Features
      ════════════════════════════════════════════════════════ */}
        <div className="ac-root">
          <style>{`
          .ac-root {
            background: #fff; color: #1a1a1a;
            font-family: "Inter","Helvetica Neue",Helvetica,Arial,sans-serif;
            position: relative; isolation: isolate; z-index: 1;
            overflow: hidden;
          }
          .ac-wrap { max-width: 1360px; margin: 0 auto; padding: 0 4rem 5rem; }
          .ac-head {
            border-top: 2px solid #000; padding-top: 1.4rem; margin-bottom: 3rem;
          }
          .ac-eyebrow {
            font-size: 0.65rem; font-weight: 700; letter-spacing: 0.14em;
            text-transform: uppercase; color: #757575; margin: 0 0 0.6rem;
          }
          .ac-title {
            font-family: "Source Serif 4","PT Serif",Georgia,serif;
            font-size: clamp(2rem,4vw,3.5rem); font-weight: 700;
            line-height: 1.08; margin: 0 0 0.8rem; color: #1a1a1a;
          }
          .ac-title em { font-style: italic; }
          .ac-subtitle {
            font-size: 0.95rem; color: #757575; line-height: 1.65;
            max-width: 480px; margin: 0;
          }
          .ac-grid {
            display: grid; grid-template-columns: repeat(3, 1fr);
            border-top: 1px solid #d7d7d7; gap: 0;
          }
          .ac-card {
            padding: 2rem 2rem 2rem 0;
            border-right: 1px solid #d7d7d7;
            display: flex; flex-direction: column; gap: 0.8rem;
          }
          .ac-card:last-child { border-right: none; padding-right: 0; }
          .ac-card:not(:first-child) { padding-left: 2rem; }
          .ac-badge {
            font-size: 0.6rem; font-weight: 700; letter-spacing: 0.12em;
            text-transform: uppercase; color: #757575;
            border: 1px solid #d7d7d7; padding: 0.2rem 0.5rem;
            width: fit-content;
          }
          .ac-card-title {
            font-family: "Source Serif 4","PT Serif",Georgia,serif;
            font-size: 1.35rem; font-weight: 700; line-height: 1.2;
            margin: 0; color: #1a1a1a;
          }
          .ac-card-desc { font-size: 0.875rem; color: #3a3a3a; line-height: 1.65; margin: 0; }
          .ac-footer {
            padding-top: 2.5rem;
            font-size: 0.75rem; color: #757575; letter-spacing: 0.04em;
            border-top: 1px solid #d7d7d7; margin-top: 0;
            text-align: center;
          }
          .ac-footer strong { color: #1a1a1a; font-weight: 700; }
          @media (max-width: 1024px) {
            .ac-wrap { padding: 0 2rem 4rem; }
            .ac-grid { grid-template-columns: 1fr; }
            .ac-card { border-right: none; border-bottom: 1px solid #d7d7d7; padding: 1.5rem 0 !important; }
            .ac-card:last-child { border-bottom: none; }
          }
          @media (max-width: 640px) {
            .ac-wrap { padding: 0 1.1rem 3rem; }
          }
        `}</style>
          <div
            className="pointer-events-none absolute inset-0"
            style={{ mixBlendMode: "multiply", opacity: 0.18 }}
          >
            <Image src="/fossil-hall.webp" alt="" fill className="object-cover object-top" />
          </div>
          <div className="ac-wrap" style={{ position: "relative" }}>
            <div className="ac-head">
              <p className="ac-eyebrow font-mono">Sota</p>
              <h2 className="ac-title">
                Trải nghiệm <em>toàn diện</em>
              </h2>
              <p className="ac-subtitle">
                Khám phá văn hoá và nghệ thuật nhân loại theo cách của bạn — miễn phí, không giới
                hạn.
              </p>
            </div>

            <div className="ac-grid">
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
                <div key={b.label} className="ac-card">
                  <span className="ac-badge font-mono">{b.badge}</span>
                  <h3 className="ac-card-title">{b.label}</h3>
                  <p className="ac-card-desc">{b.desc}</p>
                </div>
              ))}
            </div>

            <p className="ac-footer font-mono">
              Tham quan tại <strong>Washington D.C.</strong> · Mở cửa 10:00 — 17:30 hàng ngày
            </p>
          </div>
        </div>
      </PageFrame>
    </>
  )
}
