"use client"

import Link from "next/link"

export function PfFrontSection() {
  return (
    <div className="pf-root">
      <style>{`
        .pf-root {
          background: #fff;
          color: #1a1a1a;
          font-family: "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif;
          position: relative;
          isolation: isolate;
          z-index: 1;
          padding-top: 3rem;
        }
        .pf-root a { color: inherit; text-decoration: none; }
        .pf-root a:hover { color: #eb0400; }

        /* promo */
        .pf-promo { max-width: 1360px; margin: 0 auto; padding: 0 4rem; }
        .pf-promo__inner {
          display: flex; align-items: center; justify-content: center;
          gap: 1.75rem;
          border-top: 1px solid #000; border-bottom: 1px solid #000;
          padding: 0.5rem 0;
        }
        .pf-promo__badge {
          flex: none; width: 84px; height: 84px; margin: 0 0.35rem;
          border: 2px solid #000; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-family: "Source Serif 4", "PT Serif", Georgia, serif;
          font-size: 2rem; font-weight: 700; line-height: 1;
          box-shadow: 0 0 0 4px #fff, 0 0 0 5px #000;
        }
        .pf-promo__text { font-size: 1rem; letter-spacing: -0.005em; }
        .pf-promo__text strong { font-weight: 700; }
        .pf-promo__text s { color: #757575; }
        .pf-root .pf-promo__btn {
          background: #000; color: #fff;
          padding: 0.9rem 1.5rem;
          font-size: 12px; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          transition: background 0.2s ease;
          display: inline-block;
        }
        .pf-root .pf-promo__btn:hover { background: #eb0400; color: #fff; }

        /* wrap */
        .pf-wrap { max-width: 1360px; margin: 0 auto; padding: 0 4rem; }

        /* front-grid */
        .pf-front-grid {
          display: grid;
          grid-template-columns: repeat(12, minmax(0, 1fr));
          gap: 2.6rem 2.125rem;
          padding: 2.75rem 0 0;
        }
        .pf-col-left  { grid-column: span 3; }
        .pf-col-center{ grid-column: span 6; }
        .pf-col-right { grid-column: span 3; }

        /* feed-card */
        .pf-feed-card + .pf-feed-card { margin-top: 2.2rem; padding-top: 2.2rem; border-top: 1px solid #d7d7d7; }
        .pf-feed-card__img { display: block; overflow: hidden; background: #f7f7f7; aspect-ratio: 2/1; }
        .pf-feed-card__img img { width: 100%; height: 100%; object-fit: cover; }
        .pf-rubric { font-size: 0.75rem; font-weight: 700; letter-spacing: 0.03em; text-transform: uppercase; margin-top: 1rem; }
        .pf-feed-hed { font-family: "Source Serif 4", "PT Serif", Georgia, serif; font-size: 1.5rem; font-weight: 700; line-height: 1.167; margin-top: 0.55rem; }
        .pf-meta { font-size: 0.75rem; line-height: 1.333; color: #2b2b2b; margin-top: 0.7rem; }
        .pf-meta--date { color: #757575; margin-top: 0.2rem; }

        /* feature-lead */
        .pf-feature-lead__img { display: block; overflow: hidden; background: #f7f7f7; aspect-ratio: 2/1; }
        .pf-feature-lead__img img { width: 100%; height: 100%; object-fit: cover; }
        .pf-feature-lead .pf-rubric { margin-top: 1.15rem; }
        .pf-feature-hed { font-family: "Source Serif 4", "PT Serif", Georgia, serif; font-size: 2.25rem; font-weight: 700; line-height: 1.111; margin-top: 0.55rem; }

        /* center-package / section-label */
        .pf-center-package { margin-top: 2.8rem; border-top: 2px solid #000; padding-top: 1rem; }
        .pf-section-label { font-size: 0.92rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.02em; }

        /* split-card */
        .pf-split-card { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,0.92fr); gap: 1.8rem; padding: 1.3rem 0 1.6rem; border-bottom: 1px solid #d7d7d7; }
        .pf-split-card:last-child { border-bottom: 0; }
        .pf-split-hed { font-family: "Source Serif 4", "PT Serif", Georgia, serif; font-size: 1.5rem; font-weight: 700; line-height: 1.167; margin-top: 0.45rem; }
        .pf-split-card__img { display: block; overflow: hidden; background: #f7f7f7; aspect-ratio: 2/1; align-self: start; }
        .pf-split-card__img img { width: 100%; height: 100%; object-fit: cover; }

        /* video feed-card */
        .pf-feed-card__video {
          display: block; overflow: hidden;
          background: #c8c4bc; aspect-ratio: 2/1;
          position: relative;
        }
        .pf-feed-card__video video {
          position: absolute; inset: 0;
          width: 100%; height: 100%; object-fit: cover;
        }

        /* dino video banner */
        .pf-dino-banner {
          position: relative; overflow: hidden;
          aspect-ratio: 2/1; background: #c8c4bc;
          cursor: pointer; display: block;
        }
        .pf-dino-banner video {
          position: absolute; inset: 0;
          width: 100%; height: 100%;
          object-fit: cover;
        }
        .pf-dino-label {
          position: absolute; bottom: 10px; left: 14px; z-index: 2;
          font-family: var(--font-mono, monospace);
          font-size: 0.6rem; letter-spacing: 0.15em;
          text-transform: uppercase; color: rgba(255,255,255,0.6);
        }
        .pf-dino-fig {
          position: absolute; top: 10px; right: 14px; z-index: 2;
          font-family: var(--font-mono, monospace);
          font-size: 0.6rem; letter-spacing: 0.1em; color: rgba(255,255,255,0.4);
        }

        /* latest */
        .pf-latest { border-top: 2px solid #000; padding-top: 0.9rem; }
        .pf-latest__title { font-size: 0.875rem; font-weight: 700; letter-spacing: 0.02em; text-transform: uppercase; }
        .pf-latest__list { margin-top: 0.4rem; list-style: none; padding: 0; }
        .pf-latest__list li { padding: 1.25rem 0; border-bottom: 1px solid #d7d7d7; }
        .pf-latest__hed { display: block; font-size: 1rem; font-weight: 600; line-height: 1.25; }
        .pf-latest__list .pf-meta { margin-top: 0.4rem; }
        .pf-latest__credit { color: #757575; margin-top: 0.1rem; font-size: 0.75rem; }

        @media (max-width: 1024px) {
          .pf-front-grid { grid-template-columns: repeat(8, minmax(0,1fr)); }
          .pf-col-center { grid-column: span 8; order: 1; }
          .pf-col-left   { grid-column: span 4; order: 2; }
          .pf-col-right  { grid-column: span 4; order: 3; }
        }
        @media (max-width: 640px) {
          .pf-promo { padding: 0 1.1rem; }
          .pf-promo__inner { flex-wrap: wrap; gap: 0.9rem 1.2rem; padding: 1rem 0; justify-content: center; }
          .pf-wrap { padding: 0 1.1rem; }
          .pf-front-grid { grid-template-columns: 1fr; gap: 2rem; padding-top: 1.8rem; }
          .pf-col-left, .pf-col-center, .pf-col-right { grid-column: 1; }
          .pf-col-center { order: 1; } .pf-col-left { order: 2; } .pf-col-right { order: 3; }
          .pf-split-card { grid-template-columns: 1fr; gap: 1rem; }
        }
      `}</style>

      {/* Promo bar */}
      <div className="pf-promo">
        <div className="pf-promo__inner">
          <p className="pf-promo__text">
            <strong>KHÁM PHÁ MIỄN PHÍ:</strong> Vào cửa tự do tại 6 bảo tàng Smithsonian.
          </p>
          <Link className="pf-promo__btn" href="/dat-ve">
            Đặt vé tham quan
          </Link>
        </div>
      </div>

      {/* Front grid */}
      <div className="pf-wrap">
        <div className="pf-front-grid">
          {/* col-left: 2 feed cards — 2 bảo tàng nhỏ */}
          <div className="pf-col-left">
            <article className="pf-feed-card">
              <Link href="/bao-tang/hang-khong-vu-tru" className="pf-feed-card__img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/air-space/launch-poster.webp"
                  alt="National Air and Space Museum"
                  loading="lazy"
                />
              </Link>
              <p className="pf-rubric">Hàng không &amp; Vũ trụ</p>
              <h2 className="pf-feed-hed">
                <Link href="/bao-tang/hang-khong-vu-tru">National Air and Space Museum</Link>
              </h2>
              <p className="pf-meta">
                Flyer của anh em Wright, Apollo 11 và những hiện vật hàng đầu về lịch sử hàng không
                vũ trụ nhân loại.
              </p>
              <p className="pf-meta pf-meta--date">Washington D.C. · Mở cửa 10:00 — 17:30</p>
            </article>
            <article className="pf-feed-card">
              <Link href="/kham-pha" className="pf-feed-card__img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/museum-elephant.webp"
                  alt="National Museum of American History"
                  loading="lazy"
                />
              </Link>
              <p className="pf-rubric">Lịch sử Hoa Kỳ</p>
              <h2 className="pf-feed-hed">
                <Link href="/kham-pha">National Museum of American History</Link>
              </h2>
              <p className="pf-meta">
                Từ lá cờ Star-Spangled Banner đến máy Atari — kho tàng hiện vật định hình bản sắc
                văn hóa Mỹ.
              </p>
              <p className="pf-meta pf-meta--date">Washington D.C. · Mở cửa 10:00 — 17:30</p>
            </article>
          </div>

          {/* col-center: bảo tàng nổi bật + thông tin chung */}
          <div className="pf-col-center">
            <article className="pf-feature-lead">
              <Link
                href="/bao-tang/lich-su-tu-nhien"
                className="pf-dino-banner"
                aria-label="Khám phá Bảo tàng Lịch sử Tự nhiên"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/fossil-hall.webp"
                  alt="Fossil Hall — National Museum of Natural History"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                <span
                  className="pf-dino-label"
                  style={{
                    background: "rgba(0,0,0,0.7)",
                    padding: "0.25rem 0.55rem",
                    color: "#fff",
                  }}
                >
                  Scale 1:10 · Fossil Hall
                </span>
                <span
                  className="pf-dino-fig"
                  style={{ background: "rgba(0,0,0,0.7)", padding: "0.2rem 0.5rem", color: "#fff" }}
                >
                  Fig. 01
                </span>
              </Link>
              <p className="pf-rubric">Lịch sử Tự nhiên</p>
              <h1 className="pf-feature-hed">
                <Link href="/bao-tang/lich-su-tu-nhien">National Museum of Natural History</Link>
              </h1>
              <p className="pf-meta">
                Một trong những bảo tàng được ghé thăm nhiều nhất thế giới — hóa thạch khủng long,
                thiên thạch, kim cương Hope và hơn 145 triệu mẫu vật.
              </p>
              <p className="pf-meta pf-meta--date">Washington D.C. · Vào cửa miễn phí</p>
            </article>

            <section className="pf-center-package">
              <h2 className="pf-section-label">Triển lãm đang diễn ra</h2>
              <article className="pf-split-card">
                <div className="pf-split-card__text">
                  <h3 className="pf-split-hed">
                    <Link href="/bao-tang/lich-su-tu-nhien">Hóa thạch: Dòng thời gian sâu</Link>
                  </h3>
                  <p className="pf-meta">Lịch sử Tự nhiên</p>
                  <p className="pf-meta pf-meta--date">Đến 30 tháng 6, 2027</p>
                </div>
                <Link href="/bao-tang/lich-su-tu-nhien" className="pf-split-card__img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/nhm/01.webp" alt="Hóa thạch Đại Trung sinh" loading="lazy" />
                </Link>
              </article>
              <article className="pf-split-card">
                <div className="pf-split-card__text">
                  <h3 className="pf-split-hed">
                    <Link href="/bao-tang/hang-khong-vu-tru">
                      Bước ra quỹ đạo: Kỷ nguyên vũ trụ mới
                    </Link>
                  </h3>
                  <p className="pf-meta">Hàng không &amp; Vũ trụ</p>
                  <p className="pf-meta pf-meta--date">Đến 15 tháng 9, 2027</p>
                </div>
                <Link href="/bao-tang/hang-khong-vu-tru" className="pf-split-card__img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/air-space/first-flight.webp"
                    alt="Kỷ nguyên vũ trụ mới"
                    loading="lazy"
                  />
                </Link>
              </article>
            </section>
          </div>

          {/* col-right: latest — tin tức bảo tàng */}
          <aside className="pf-col-right pf-latest">
            <h2 className="pf-latest__title">Mới nhất</h2>
            <ul className="pf-latest__list">
              {[
                {
                  title: "Phát hiện mới: Mẫu thiên thạch hiếm tại NHM",
                  by: "Lịch sử Tự nhiên",
                  credit: "Bộ sưu tập Meteorite Hall",
                  href: "/bao-tang/lich-su-tu-nhien",
                },
                {
                  title: "Triển lãm Apollo 50 năm: Hành trình lên Mặt Trăng",
                  by: "Hàng không & Vũ trụ",
                  href: "/bao-tang/hang-khong-vu-tru",
                },
                {
                  title: "Star-Spangled Banner được phục chế hoàn toàn",
                  by: "Lịch sử Hoa Kỳ",
                  href: "/kham-pha",
                },
                {
                  title: "37 mẫu vật 3D mới từ Smithsonian Open Access",
                  by: "Sota · Toàn hệ thống",
                  href: "/tham-quan/lich-su-tu-nhien",
                },
                {
                  title: "Hướng dẫn tham quan cụm bảo tàng National Mall",
                  by: "Sota · Lịch tham quan",
                  href: "/kham-pha",
                },
                {
                  title: "Đặt vé trực tuyến — miễn phí, không xếp hàng",
                  by: "Sota · Dịch vụ",
                  href: "/dat-ve",
                },
              ].map((item) => (
                <li key={item.title}>
                  <Link className="pf-latest__hed" href={item.href}>
                    {item.title}
                  </Link>
                  <p className="pf-meta">{item.by}</p>
                  {item.credit && <p className="pf-meta pf-latest__credit">{item.credit}</p>}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </div>
  )
}
