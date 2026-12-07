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
            <Link className="pf-rv-section__more" href="/kham-pha">Xem cẩm nang bảo tàng →</Link>
          </div>

          <div className="pf-rv-grid">
            {/* Feature — Hope Diamond */}
            <article>
              <a className="pf-rv-feature__img" href="/hien-vat/hope-diamond">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="https://upload.wikimedia.org/wikipedia/commons/1/15/Hope_Diamond.jpg" alt="Hope Diamond" loading="lazy" />
              </a>
              <div className="pf-rv-feature__meta">
                <h3 className="pf-rv-feature__hed"><a href="/hien-vat/hope-diamond"><em>Hope Diamond</em></a></h3>
                <p className="pf-rv-feature__dek">Viên kim cương 45,52 carat màu xanh huyền thoại — từ hoàng cung Pháp đến Smithsonian, hơn 1 tỷ năm tuổi.</p>
                <p className="pf-rv-meta">Lịch sử Tự nhiên · Blue diamond, 45.52 ct</p>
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
                  img: "https://upload.wikimedia.org/wikipedia/commons/d/dc/NASM-NASM2013-02663.jpg",
                  href: "/hien-vat/apollo-11-command-module",
                },
                {
                  rubric: "Hàng không & Vũ trụ",
                  title: "1903 Wright Flyer",
                  artist: "Wilbur & Orville Wright · 1903",
                  dek: "Chiếc máy bay thực hiện chuyến bay có động cơ đầu tiên của nhân loại tại Kitty Hawk — 12 giây thay đổi lịch sử.",
                  img: "https://upload.wikimedia.org/wikipedia/commons/0/08/1903_Wright_Flyer.jpg",
                  href: "/hien-vat/wright-brothers-flyer",
                },
                {
                  rubric: "Lịch sử Tự nhiên",
                  title: "Triceratops horridus Skull",
                  artist: "Hoá thạch tự nhiên · ~68 triệu năm trước",
                  dek: "Hộp sọ Triceratops hoàn chỉnh từ thời Cretaceous muộn — một trong những mẫu vật khủng long được bảo tồn tốt nhất thế giới.",
                  img: "https://upload.wikimedia.org/wikipedia/commons/5/5e/03.TriceratopsHorridus.NMNH.WDC.17August2011_%286056705978%29.jpg",
                  href: "/hien-vat/triceratops-skull",
                },
                {
                  rubric: "Nghệ thuật",
                  title: "Water Lilies",
                  artist: "Claude Monet · 1906",
                  dek: "Một trong những tác phẩm nổi bật nhất trong loạt tranh Hoa Súng — ánh sáng buổi chiều phản chiếu trên mặt hồ Giverny.",
                  img: "https://upload.wikimedia.org/wikipedia/commons/a/aa/Claude_Monet_-_Water_Lilies_-_1906%2C_Ryerson.jpg",
                  href: "/hien-vat/water-lilies-monet",
                },
              ].map((item) => (
                <article key={item.title} className="pf-rv-row">
                  <div>
                    <p className="pf-rv-rubric">{item.rubric}</p>
                    <h3 className="pf-rv-row__hed"><a href={item.href}><em>{item.title}</em></a></h3>
                    <p className="pf-rv-row__artist">{item.artist}</p>
                    <p className="pf-rv-row__dek">{item.dek}</p>
                  </div>
                  <a className="pf-rv-row__thumb" href={item.href}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.img} alt="" loading="lazy" />
                  </a>
                </article>
              ))}
            </div>
          </div>

          <div className="pf-rv-see-more">
            <Link className="pf-rv-btn-dark" href="/kham-pha">Khám phá cụm bảo tàng</Link>
          </div>
        </section>
      </div>
    </div>
  )
}
