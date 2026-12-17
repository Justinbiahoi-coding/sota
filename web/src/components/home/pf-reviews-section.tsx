import Link from "next/link"

export function PfReviewsSection() {
  return (
    <div className="pf-rv-root">
      <style>{`
        .pf-rv-root {
          background: #fff; color: #1a1a1a;
          font-family: "Inter","Helvetica Neue",Helvetica,Arial,sans-serif;
          position: relative;
          isolation: isolate;
          z-index: 1;
        }
        .pf-rv-root a { color: inherit; text-decoration: none; }
        .pf-rv-root a:hover { color: #eb0400; }

        .pf-rv-wrap { max-width: 1360px; margin: 0 auto; padding: 0 4rem; }

        /* section */
        .pf-rv-section { padding: 4.2rem 0 0; }
        .pf-rv-section__head {
          display: flex; align-items: baseline; justify-content: space-between; gap: 1.5rem;
          padding-top: 1.4rem; border-top: 2px solid #000; margin-bottom: 1.8rem;
        }
        .pf-rv-section__title {
          font-family: "Source Serif 4","PT Serif",Georgia,serif;
          font-size: clamp(1.6rem, 2.1vw, 2.25rem); font-weight: 700; line-height: 1.111;
        }
        .pf-rv-section__more {
          font-size: 12px; font-weight: 600; letter-spacing: 0.083em; text-transform: uppercase;
          white-space: nowrap;
        }
        .pf-rv-section__more:hover { color: #eb0400; }

        /* grid */
        .pf-rv-grid {
          display: grid;
          grid-template-columns: minmax(0, 704fr) minmax(0, 736fr);
          gap: 2rem; align-items: start;
        }

        /* feature */
        .pf-rv-feature__img { display: block; aspect-ratio: 1/1; overflow: hidden; background: #f7f7f7; }
        .pf-rv-feature__img img { width: 100%; height: 100%; object-fit: cover; }
        .pf-rv-feature__meta { max-width: 64ch; margin: 0 auto; padding-top: 1rem; text-align: center; }
        .pf-rv-feature__hed {
          font-family: "Source Serif 4","PT Serif",Georgia,serif;
          font-size: 1.5rem; font-weight: 700; font-style: italic; line-height: 1.167;
        }
        .pf-rv-feature__dek {
          font-family: "Source Serif 4","PT Serif",Georgia,serif;
          font-size: 0.875rem; line-height: 1.5; color: #757575; margin-top: 0.5rem;
        }

        /* review list */
        .pf-rv-list { border-top: 2px solid #000; }
        .pf-rv-row {
          display: grid; grid-template-columns: minmax(0,1fr) 200px;
          gap: 2rem; padding: 2rem 0; border-bottom: 1px solid #d7d7d7;
        }
        .pf-rv-rubric {
          font-size: 12px; font-weight: 600; letter-spacing: 0.083em;
          text-transform: uppercase; color: #1a1a1a;
        }
        .pf-rv-row__hed {
          font-family: "Source Serif 4","PT Serif",Georgia,serif;
          font-size: 1.5rem; font-weight: 700; font-style: italic; line-height: 1.167; margin-top: 0.4rem;
        }
        .pf-rv-row__artist { font-size: 0.875rem; color: #757575; margin-top: 0.25rem; }
        .pf-rv-row__dek {
          font-family: "Source Serif 4","PT Serif",Georgia,serif;
          font-size: 0.9rem; line-height: 1.5; color: #757575; margin-top: 0.45rem;
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
        }
        .pf-rv-meta { font-size: 0.75rem; color: #757575; margin-top: 0.7rem; }
        .pf-rv-row__thumb { display: block; width: 200px; aspect-ratio: 1/1; overflow: hidden; background: #f7f7f7; }
        .pf-rv-row__thumb img { width: 100%; height: 100%; object-fit: cover; }

        /* see more */
        .pf-rv-see-more { display: flex; justify-content: center; margin-top: 2.4rem; padding-bottom: 4.2rem; }
        .pf-rv-btn-dark {
          display: inline-flex; align-items: center; justify-content: center;
          padding: 0.8rem 1.5rem;
          background: transparent; color: #000; border: 1px solid #000;
          font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;
          transition: background 0.2s, color 0.2s; cursor: pointer; text-decoration: none;
        }
        .pf-rv-btn-dark:hover { background: #000; color: #fff; }

        @media (max-width: 1024px) {
          .pf-rv-wrap { padding: 0 2rem; }
          .pf-rv-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .pf-rv-wrap { padding: 0 1.1rem; }
          .pf-rv-row { grid-template-columns: 1fr; gap: 1rem; }
          .pf-rv-row__thumb { width: 100%; aspect-ratio: 2/1; order: -1; }
        }
      `}</style>

      <div className="pf-rv-wrap">
        <section className="pf-rv-section">
          <div className="pf-rv-section__head">
            <h2 className="pf-rv-section__title">Hiện vật nổi bật</h2>
            <Link className="pf-rv-section__more" href="/kham-pha">
              Xem cẩm nang bảo tàng →
            </Link>
          </div>

          <div className="pf-rv-grid">
            {/* Feature — Wankel T. Rex & Hope Diamond */}
            <article>
              <Link className="pf-rv-feature__img" href="/tham-quan/lich-su-tu-nhien">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/nhm/03.webp" alt="Bộ sưu tập Tiêu bản Lịch sử Tự nhiên" loading="lazy" />
              </Link>
              <div className="pf-rv-feature__meta">
                <h3 className="pf-rv-feature__hed">
                  <Link href="/tham-quan/lich-su-tu-nhien">
                    <em>Bộ sưu tập Fossil &amp; Kim cương Hope</em>
                  </Link>
                </h3>
                <p className="pf-rv-feature__dek">
                  Từ viên kim cương 45,52 carat màu xanh huyền thoại đến tiêu bản hóa thạch Đại
                  Trung sinh — khám phá không gian 3D ngay hôm nay.
                </p>
                <p className="pf-rv-meta">Lịch sử Tự nhiên · Bộ sưu tập 3D</p>
              </div>
            </article>

            {/* Review list — 4 artifacts */}
            <div className="pf-rv-list">
              {[
                {
                  rubric: "Hàng không & Vũ trụ",
                  title: "Apollo 11 Command Module Columbia",
                  artist: "NASA / North American Aviation · 1969",
                  dek: "Module chỉ huy đưa Armstrong, Aldrin và Collins đến Mặt Trăng và trở về an toàn — hiện vật biểu tượng của thời đại chinh phục vũ trụ.",
                  img: "/air-space/columbia-preview.webp",
                  href: "/tham-quan/hang-khong-vu-tru",
                },
                {
                  rubric: "Hàng không & Vũ trụ",
                  title: "1903 Wright Flyer",
                  artist: "Wilbur & Orville Wright · 1903",
                  dek: "Chiếc máy bay thực hiện chuyến bay có động cơ đầu tiên của nhân loại tại Kitty Hawk — 12 giây thay đổi lịch sử.",
                  img: "/air-space/first-flight.webp",
                  href: "/tham-quan/hang-khong-vu-tru",
                },
                {
                  rubric: "Lịch sử Tự nhiên",
                  title: "Triceratops horridus Skull",
                  artist: "Hóa thạch tự nhiên · ~68 triệu năm trước",
                  dek: "Hộp sọ Triceratops hoàn chỉnh từ thời Cretaceous muộn — một trong những mẫu vật khủng long được bảo tồn tốt nhất thế giới.",
                  img: "/nhm/02.webp",
                  href: "/tham-quan/lich-su-tu-nhien",
                },
                {
                  rubric: "Nghệ thuật",
                  title: "Smithsonian Castle in Bloom",
                  artist: "Kho lưu trữ Di sản · Washington, D.C.",
                  dek: "Không gian nghệ thuật và di sản kiến trúc đỏ đặc trưng dọc đại lộ National Mall.",
                  img: "/gallery/EndOfGallery.webp",
                  href: "/kham-pha",
                },
              ].map((item) => (
                <article key={item.title} className="pf-rv-row">
                  <div>
                    <p className="pf-rv-rubric">{item.rubric}</p>
                    <h3 className="pf-rv-row__hed">
                      <Link href={item.href}>
                        <em>{item.title}</em>
                      </Link>
                    </h3>
                    <p className="pf-rv-row__artist">{item.artist}</p>
                    <p className="pf-rv-row__dek">{item.dek}</p>
                  </div>
                  <Link className="pf-rv-row__thumb" href={item.href}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.img} alt={item.title} loading="lazy" />
                  </Link>
                </article>
              ))}
            </div>
          </div>

          <div className="pf-rv-see-more">
            <Link className="pf-rv-btn-dark" href="/kham-pha">
              Khám phá cụm bảo tàng
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
