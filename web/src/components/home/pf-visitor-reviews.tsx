"use client"

import { useRef, useState } from "react"

const REVIEWS = [
  {
    quote:
      "Viên Kim cương Hope một mình đã xứng đáng cả chuyến đi. Vào cửa miễn phí mà trải nghiệm đẳng cấp thế giới.",
    name: "Sarah M.",
    museum: "Lịch sử Tự nhiên",
    stars: 5,
  },
  {
    quote:
      "Đứng cạnh module chỉ huy Apollo 11 khiến tôi rùng mình. Lịch sử hiện ra trước mắt một cách rất thật.",
    name: "James K.",
    museum: "Hàng không & Vũ trụ",
    stars: 5,
  },
  {
    quote:
      "Bộ xương T-rex trong sảnh chính thật ấn tượng. Các con tôi đứng há hốc mồm cả tiếng đồng hồ.",
    name: "Lisa T.",
    museum: "Lịch sử Tự nhiên",
    stars: 5,
  },
  {
    quote:
      "Chiếc Flyer của anh em Wright — nhìn thật mà như không thật. Đáng để dành cả buổi ở đây.",
    name: "David R.",
    museum: "Hàng không & Vũ trụ",
    stars: 5,
  },
  {
    quote: "Ở 4 tiếng vẫn chưa muốn về. Mỗi góc một câu chuyện khác nhau, không chỗ nào nhàm.",
    name: "Maria L.",
    museum: "Lịch sử Tự nhiên",
    stars: 5,
  },
  {
    quote: "Phòng đại dương và vườn bướm là hai điểm ẩn mà ít ai chú ý — đẹp hơn cả mong đợi.",
    name: "Chen W.",
    museum: "Lịch sử Tự nhiên",
    stars: 5,
  },
  {
    quote: "Đứng dưới tàu con thoi Discovery là khoảnh khắc không thể nào quên trong đời.",
    name: "Tom B.",
    museum: "Hàng không & Vũ trụ",
    stars: 5,
  },
  {
    quote:
      "Bảo tàng miễn phí hay nhất thế giới. Bộ sưu tập lịch sử tự nhiên ở đây thật sự choáng ngợp.",
    name: "Ana P.",
    museum: "Lịch sử Tự nhiên",
    stars: 5,
  },
]

const PER_PAGE = 4

export function PfVisitorReviews() {
  const [page, setPage] = useState(0)
  const totalPages = Math.ceil(REVIEWS.length / PER_PAGE)
  const listRef = useRef<HTMLDivElement>(null)
  const wheelCooldown = useRef(false)

  const go = (dir: 1 | -1) => {
    setPage((p) => Math.max(0, Math.min(totalPages - 1, p + dir)))
  }

  const onWheel = (e: React.WheelEvent) => {
    const dx = Math.abs(e.deltaX)
    const dy = Math.abs(e.deltaY)
    if (dx < 5 && dy < 5) return // ignore tiny jitter
    if (dy > dx * 2) return // mostly vertical → let page scroll
    e.preventDefault()
    if (wheelCooldown.current) return
    wheelCooldown.current = true
    go(e.deltaX > 0 ? 1 : -1)
    setTimeout(() => {
      wheelCooldown.current = false
    }, 500)
  }

  const slice = REVIEWS.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE)

  return (
    <div className="pf-vr-root">
      <style>{`
        .pf-vr-root {
          background: #fff; color: #1a1a1a;
          font-family: "Inter","Helvetica Neue",Helvetica,Arial,sans-serif;
          position: relative; isolation: isolate; z-index: 1;
        }
        .pf-vr-wrap { max-width: 1360px; margin: 0 auto; padding: 0 4rem; }

        .pf-vr-head {
          display: flex; align-items: baseline; justify-content: space-between;
          border-top: 2px solid #000; padding-top: 1.4rem; margin-bottom: 2rem;
        }
        .pf-vr-title {
          font-family: "Source Serif 4","PT Serif",Georgia,serif;
          font-size: clamp(1.4rem,2vw,2rem); font-weight: 700; line-height: 1.1;
        }
        .pf-vr-arrows { display: flex; gap: 0.5rem; }
        .pf-vr-arrow {
          width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;
          border: 1px solid #d7d7d7; background: none; cursor: pointer; font-size: 1rem;
          color: #1a1a1a; transition: border-color 0.15s, background 0.15s;
        }
        .pf-vr-arrow:hover:not(:disabled) { border-color: #000; background: #000; color: #fff; }
        .pf-vr-arrow:disabled { color: #ccc; border-color: #e8e8e8; cursor: default; }

        .pf-vr-grid {
          display: grid; grid-template-columns: repeat(4, minmax(0,1fr));
          border-top: 1px solid #d7d7d7;
          cursor: grab;
        }
        .pf-vr-grid:active { cursor: grabbing; }
        .pf-vr-card {
          padding: 1.5rem 1.5rem 1.5rem 0;
          border-right: 1px solid #d7d7d7;
        }
        .pf-vr-card:last-child { border-right: none; padding-right: 0; }
        .pf-vr-card:not(:first-child) { padding-left: 1.5rem; }

        .pf-vr-quote {
          font-family: "Source Serif 4","PT Serif",Georgia,serif;
          font-size: 1.05rem; line-height: 1.55; font-style: italic; color: #1a1a1a;
        }
        .pf-vr-name { margin-top: 1rem; font-size: 0.875rem; color: #1a1a1a; font-weight: 500; }
        .pf-vr-museum {
          margin-top: 0.3rem; font-size: 0.72rem; font-weight: 600;
          letter-spacing: 0.08em; text-transform: uppercase; color: #757575;
        }
        .pf-vr-stars { display: flex; gap: 2px; margin-top: 0.5rem; }
        .pf-vr-star { color: #000; font-size: 0.65rem; }

        .pf-vr-dots {
          display: flex; justify-content: center; gap: 0.5rem;
          padding: 1.6rem 0 3rem;
        }
        .pf-vr-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: #d7d7d7; border: none; cursor: pointer; padding: 0; transition: background 0.2s;
        }
        .pf-vr-dot.active { background: #000; }

        .pf-vr-source {
          text-align: center; font-size: 0.7rem; color: #aaa; letter-spacing: 0.05em;
          text-transform: uppercase; padding-bottom: 0.5rem;
        }

        @media (max-width: 1024px) {
          .pf-vr-wrap { padding: 0 2rem; }
          .pf-vr-grid { grid-template-columns: repeat(2, 1fr); }
          .pf-vr-card:nth-child(2) { border-right: none; }
          .pf-vr-card:nth-child(3) { border-top: 1px solid #d7d7d7; padding-left: 0; border-right: 1px solid #d7d7d7; }
          .pf-vr-card:nth-child(4) { border-top: 1px solid #d7d7d7; border-right: none; }
        }
        @media (max-width: 640px) {
          .pf-vr-wrap { padding: 0 1.1rem; }
          .pf-vr-grid { grid-template-columns: 1fr; }
          .pf-vr-card { border-right: none !important; border-top: 1px solid #d7d7d7; padding: 1.2rem 0 !important; }
          .pf-vr-card:first-child { border-top: none; }
        }
      `}</style>

      <div className="pf-vr-wrap">
        <div className="pf-vr-head">
          <h2 className="pf-vr-title">Đánh giá từ khách tham quan</h2>
          <div className="pf-vr-arrows">
            <button
              type="button"
              className="pf-vr-arrow"
              onClick={() => go(-1)}
              disabled={page === 0}
              aria-label="Trang trước"
            >
              ‹
            </button>
            <button
              type="button"
              className="pf-vr-arrow"
              onClick={() => go(1)}
              disabled={page === totalPages - 1}
              aria-label="Trang sau"
            >
              ›
            </button>
          </div>
        </div>

        <div ref={listRef} className="pf-vr-grid" onWheel={onWheel}>
          {slice.map((r) => (
            <div key={r.name + r.museum} className="pf-vr-card">
              <p className="pf-vr-quote">&ldquo;{r.quote}&rdquo;</p>
              <p className="pf-vr-name">— {r.name}</p>
              <p className="pf-vr-museum">{r.museum}</p>
              <div className="pf-vr-stars" aria-label={`${r.stars} sao`}>
                {Array.from({ length: r.stars }).map((_, i) => (
                  <span key={i} className="pf-vr-star">
                    ★
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="pf-vr-dots">
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              type="button"
              className={`pf-vr-dot${i === page ? " active" : ""}`}
              onClick={() => setPage(i)}
              aria-label={`Trang ${i + 1}`}
            />
          ))}
        </div>

        <p className="pf-vr-source">
          ★ 4.8 / 5 · tổng hợp từ Google Maps & TripAdvisor · hơn 150,000 đánh giá
        </p>
      </div>
    </div>
  )
}
