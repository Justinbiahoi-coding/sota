"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"

const MINI_MODELS = [
  {
    uid: "62c596640dad4f15b36e751225bf6fca",
    nameVi: "Khủng long T-rex",
    museum: "Lịch sử Tự nhiên",
    href: "/tham-quan/lich-su-tu-nhien",
    preview: "/nhm/01.webp",
  },
  {
    uid: "c91467735c6743af872e65107a79beda",
    nameVi: "Wright Flyer",
    museum: "Hàng không & Vũ trụ",
    href: "/tham-quan/hang-khong-vu-tru",
    preview: "/air-space/first-flight.webp",
  },
  {
    uid: "229976b3db4646b39c44e57a7e3d8744",
    nameVi: "Voi ma mút lông mịn",
    museum: "Lịch sử Tự nhiên",
    href: "/tham-quan/lich-su-tu-nhien",
    preview: "/nhm/02.webp",
  },
  {
    uid: "372bb6781922471cada4e0a9bd5c61fb",
    nameVi: "Module Apollo 11",
    museum: "Hàng không & Vũ trụ",
    href: "/tham-quan/hang-khong-vu-tru",
    preview: "/air-space/columbia-preview.webp",
  },
]

export function Pf3dFeature() {
  const [activeUid, setActiveUid] = useState<string | null>(null)

  return (
    <div className="pf-3d-root">
      <style>{`
        .pf-3d-root {
          background: #fff; color: #1a1a1a;
          font-family: "Inter","Helvetica Neue",Helvetica,Arial,sans-serif;
          position: relative; isolation: isolate; z-index: 1;
          border-top: 2px solid #000;
        }
        .pf-3d-wrap {
          max-width: 1360px; margin: 0 auto; padding: 4rem 4rem 5rem;
          display: grid; grid-template-columns: 1fr 1fr; gap: 5rem; align-items: center;
        }

        /* left: 2x2 mini model grid */
        .pf-3d-grid {
          display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;
        }
        .pf-3d-cell {
          position: relative; overflow: hidden; background: #0c0c10;
          aspect-ratio: 4/3;
        }
        .pf-3d-cell iframe {
          width: 100%; height: 100%; border: none; display: block;
          transition: opacity 0.2s;
        }
        .pf-3d-preview-img {
          width: 100%; height: 100%; object-fit: cover;
          filter: brightness(0.86) contrast(1.05);
          transition: transform 0.5s ease, filter 0.3s ease;
        }
        .pf-3d-cell:hover .pf-3d-preview-img {
          transform: scale(1.04);
          filter: brightness(0.96);
        }
        .pf-3d-cell__label {
          position: absolute; bottom: 0; left: 0; right: 0;
          padding: 0.5rem 0.6rem 0.5rem;
          background: linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%);
          pointer-events: none;
          transition: opacity 0.2s;
        }
        .pf-3d-cell__name {
          font-size: 0.65rem; font-weight: 700; letter-spacing: 0.06em;
          text-transform: uppercase; color: #fff; line-height: 1.3;
          display: block;
        }
        .pf-3d-cell__museum {
          font-size: 0.58rem; letter-spacing: 0.05em;
          color: rgba(255,255,255,0.65); display: block; margin-top: 0.1rem;
        }
        .pf-3d-cell__actions {
          position: absolute; inset: 0; z-index: 2;
          display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.45rem;
          opacity: 0; transition: opacity 0.2s;
          background: rgba(0,0,0,0.35);
        }
        .pf-3d-cell:hover .pf-3d-cell__actions,
        .pf-3d-cell:focus-within .pf-3d-cell__actions { opacity: 1; }
        .pf-3d-cell__link-btn {
          background: rgba(0,0,0,0.78); border: 1px solid rgba(255,255,255,0.45);
          color: #fff; font-size: 0.65rem; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          padding: 0.42rem 0.85rem; text-decoration: none;
          cursor: pointer; transition: background-color 0.15s, border-color 0.15s;
        }
        .pf-3d-cell__link-btn:hover { background: #eb0400; border-color: #eb0400; }
        .pf-3d-badge {
          position: absolute; top: 0.5rem; left: 0.5rem; z-index: 3;
          display: flex; align-items: center; gap: 0.3rem;
          background: rgba(0,0,0,0.65);
          padding: 0.2rem 0.5rem; font-size: 0.55rem;
          font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #fff;
          pointer-events: none;
        }
        .pf-3d-badge__dot {
          width: 5px; height: 5px; border-radius: 50%;
          background: #22c55e;
          animation: pf3dpulse 2s ease-in-out infinite;
        }
        @keyframes pf3dpulse {
          0%,100% { opacity: 1; } 50% { opacity: 0.3; }
        }

        .pf-3d-label {
          font-size: 0.7rem; font-weight: 700; letter-spacing: 0.12em;
          text-transform: uppercase; color: #757575; margin-bottom: 1rem;
        }
        .pf-3d-title {
          font-family: "Source Serif 4","PT Serif",Georgia,serif;
          font-size: clamp(2rem, 3.5vw, 3rem); font-weight: 700;
          line-height: 1.08; margin-bottom: 1.2rem;
        }
        .pf-3d-title em { font-style: italic; }
        .pf-3d-desc {
          font-size: 1rem; line-height: 1.65; color: #3a3a3a;
          margin-bottom: 2.5rem; max-width: 44ch;
        }

        /* feature list */
        .pf-3d-features { list-style: none; padding: 0; margin: 0 0 2.5rem; display: flex; flex-direction: column; gap: 1.2rem; }
        .pf-3d-feat {
          display: grid; grid-template-columns: 36px 1fr;
          gap: 0 1rem; align-items: start;
          padding-bottom: 1.2rem; border-bottom: 1px solid #e8e8e8;
        }
        .pf-3d-feat:last-child { border-bottom: none; padding-bottom: 0; }
        .pf-3d-feat__icon {
          width: 36px; height: 36px; border: 1.5px solid #d7d7d7;
          display: flex; align-items: center; justify-content: center;
          font-size: 1rem; flex-shrink: 0; margin-top: 2px;
        }
        .pf-3d-feat__title { font-size: 0.9rem; font-weight: 700; margin-bottom: 0.2rem; }
        .pf-3d-feat__desc { font-size: 0.82rem; color: #757575; line-height: 1.5; }

        /* CTA */
        .pf-3d-actions { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
        .pf-3d-btn {
          display: inline-flex; align-items: center; gap: 0.5rem;
          padding: 0.9rem 1.8rem;
          background: #000; color: #fff;
          font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
          text-decoration: none; transition: background 0.2s;
        }
        .pf-3d-btn:hover { background: #eb0400; }
        .pf-3d-btn svg { flex-shrink: 0; }
        .pf-3d-link {
          font-size: 11px; font-weight: 600; letter-spacing: 0.08em;
          text-transform: uppercase; color: #757575; text-decoration: none;
          transition: color 0.15s;
        }
        .pf-3d-link:hover { color: #000; }

        @media (max-width: 1024px) {
          .pf-3d-wrap { grid-template-columns: 1fr; gap: 3rem; padding: 3rem 2rem 4rem; }
        }
        @media (max-width: 640px) {
          .pf-3d-wrap { padding: 2.5rem 1.1rem 3.5rem; gap: 2.5rem; }
          .pf-3d-title { font-size: 1.9rem; }
        }
      `}</style>

      <div className="pf-3d-wrap">
        {/* 2×2 mini 3D model grid — renders instant static preview until activated */}
        <div className="pf-3d-grid">
          {MINI_MODELS.map((m, i) => {
            const live = activeUid === m.uid
            return (
              <div key={m.uid} className="pf-3d-cell">
                {i === 0 && (
                  <div className="pf-3d-badge">
                    <span className="pf-3d-badge__dot" />
                    3D Live
                  </div>
                )}

                {live ? (
                  <iframe
                    src={`https://sketchfab.com/models/${m.uid}/embed?autostart=1&preload=1&ui_infos=0&ui_watermark=0&ui_ar=0&ui_theme=dark&ui_annotations=0`}
                    title={m.nameVi}
                    allow="autoplay; fullscreen; xr-spatial-tracking"
                  />
                ) : (
                  <>
                    <Image
                      src={m.preview}
                      alt={m.nameVi}
                      fill
                      sizes="(max-width: 640px) 48vw, 24vw"
                      className="pf-3d-preview-img"
                    />
                    <div className="pf-3d-cell__label">
                      <span className="pf-3d-cell__name">{m.nameVi}</span>
                      <span className="pf-3d-cell__museum">{m.museum}</span>
                    </div>
                    <div className="pf-3d-cell__actions">
                      <button
                        type="button"
                        onClick={() => setActiveUid(m.uid)}
                        className="pf-3d-cell__link-btn"
                      >
                        Xoay 3D tại đây
                      </button>
                      <Link
                        href={m.href}
                        className="pf-3d-cell__link-btn"
                        aria-label={`Xem ${m.nameVi} 3D đầy đủ`}
                      >
                        Mở phòng 3D →
                      </Link>
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>

        {/* Text */}
        <div>
          <p className="pf-3d-label">Tính năng mới · Virtual Tour</p>
          <h2 className="pf-3d-title">
            Tham quan bảo tàng
            <br />
            <em>ngay trên trình duyệt</em>
          </h2>
          <p className="pf-3d-desc">
            Sota Virtual Tour đưa bạn vào không gian triển lãm thực thụ — xoay 360°, phóng to hiện
            vật, nghe thuyết minh — không cần bay đến Washington D.C.
          </p>

          <ul className="pf-3d-features">
            {[
              {
                icon: "⬡",
                title: "Hiện vật 3D tương tác",
                desc: "Xoay, phóng to và khám phá hơn 37 tiêu bản 3D độc quyền từ Smithsonian Open Access.",
              },
              {
                icon: "◎",
                title: "Hành trình dẫn dắt",
                desc: "Chọn tour theo chủ đề — Khủng long, Vũ trụ, Lịch sử Hoa Kỳ — với thuyết minh chuyên sâu.",
              },
              {
                icon: "▣",
                title: "Không cần cài đặt",
                desc: "Chạy hoàn toàn trên WebGL trong trình duyệt. Hỗ trợ desktop, tablet và điện thoại.",
              },
            ].map((f) => (
              <li key={f.title} className="pf-3d-feat">
                <div className="pf-3d-feat__icon">{f.icon}</div>
                <div>
                  <p className="pf-3d-feat__title">{f.title}</p>
                  <p className="pf-3d-feat__desc">{f.desc}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="pf-3d-actions">
            <Link href="/tham-quan/lich-su-tu-nhien" className="pf-3d-btn">
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M8 5.14v14l11-7-11-7z" />
              </svg>
              Bắt đầu tham quan 3D
            </Link>
            <Link href="/kham-pha" className="pf-3d-link">
              Xem tất cả bảo tàng →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
