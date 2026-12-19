"use client"

import { GalleryMasthead } from "@/components/site/gallery-masthead"
import { api } from "@/lib/api/client"
import { type Museum, museums as initialMockMuseums, museumBySlug } from "@/lib/mock-data"
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Compass,
  Footprints,
  Info,
  MapPin,
  TrainTrack,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"

const DB_TO_VI_SLUG: Record<string, string> = {
  "national-museum-of-natural-history": "lich-su-tu-nhien",
  "national-air-and-space-museum": "hang-khong-vu-tru",
  "national-museum-of-american-history": "lich-su-hoa-ky",
  "national-portrait-gallery": "phong-tranh-chan-dung",
  "hirshhorn-museum-and-sculpture-garden": "hirshhorn",
  "national-museum-of-asian-art": "nghe-thuat-chau-a",
}

const DEDICATED_MUSEUM_SLUGS = new Set(["lich-su-tu-nhien", "hang-khong-vu-tru"])

const MALL_STATIONS = [
  {
    name: "Smithsonian Station (Blue / Orange / Silver)",
    desc: "Trạm Metro gần nhất, nằm ngay trung tâm đại lộ National Mall, bước lên là các gian trưng bày.",
  },
  {
    name: "L'Enfant Plaza Station (Yellow / Green)",
    desc: "Cách Bảo tàng Hàng không & Vũ trụ 5 phút đi bộ thong thả qua quảng trường.",
  },
  {
    name: "Archives-Navy Memorial Station (Yellow / Green)",
    desc: "Cách Bảo tàng Lịch sử Tự nhiên và Phòng tranh Chân dung Quốc gia 6 phút đi bộ.",
  },
]

export default function KhamPhaPage() {
  const [liveMuseums, setLiveMuseums] = useState<Museum[]>(initialMockMuseums)

  useEffect(() => {
    let active = true
    async function loadMuseums() {
      try {
        const res = await api.museums.list({ limit: 20 })
        if (active && res?.data && res.data.length > 0) {
          const merged: Museum[] = res.data.map((dbM) => {
            const viSlug = DB_TO_VI_SLUG[dbM.slug] ?? dbM.slug
            const fallback = museumBySlug(viSlug) ?? museumBySlug(dbM.slug)
            let coverImg = dbM.cover_image_path
            if (coverImg && !coverImg.startsWith("http")) {
              const base =
                process.env.NEXT_PUBLIC_SUPABASE_URL || "https://onauuvsjpnmjxqxeiuvy.supabase.co"
              coverImg = `${base}/storage/v1/object/public/museum-media/${coverImg}`
            }

            return {
              id: dbM.id,
              slug: viSlug,
              name: fallback?.name ?? dbM.name,
              nameEn: fallback?.nameEn ?? dbM.name,
              accent: fallback?.accent ?? "#eb0400",
              opens: fallback?.opens ?? "10:00",
              closes: fallback?.closes ?? "17:30",
              image: coverImg || fallback?.image || "/fossil-hall.webp",
              address: dbM.address
                ? `${dbM.address}, ${dbM.city ?? "Washington, D.C."}`
                : (fallback?.address ?? "Washington, D.C."),
              description: dbM.description || fallback?.description || "",
            }
          })
          setLiveMuseums(merged)
        }
      } catch {
        // Fallback remains initialMockMuseums
      }
    }
    void loadMuseums()
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="gallery-page">
      <GalleryMasthead
        label="Cẩm nang Thưởng ngoạn · National Mall, Washington, D.C."
        title={
          <>
            Khám phá <em>Quần thể</em> Bảo tàng.
          </>
        }
        description="Dọc theo đại lộ National Mall dài 3 km là quần thể di sản văn hóa và khoa học quy mô bậc nhất hành tinh. Tất cả các bảo tàng trong cụm Smithsonian đều mở cửa tự do phục vụ công chúng."
        image="/fossil-hall.webp"
      >
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/dat-ve" className="gallery-action">
            Đặt vé tham quan
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
          <a href="#cum-bao-tang" className="gallery-action gallery-action-muted">
            Danh mục 6 bảo tàng
          </a>
        </div>
      </GalleryMasthead>

      <div className="gallery-wrap py-12 md:py-16">
        {/* Visitor essentials */}
        <section aria-labelledby="visitor-essentials-heading">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-t-2 border-black pt-4">
            <h2
              id="visitor-essentials-heading"
              className="font-heading text-3xl font-semibold text-black"
            >
              Chỉ dẫn khách tham quan
            </h2>
            <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-stone-500">
              National Mall · Miễn phí thường trực
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            <div className="gallery-sheet flex flex-col justify-between p-6 transition-colors hover:border-black">
              <div>
                <div className="inline-flex size-10 items-center justify-center border border-[#d7d7d7] bg-[#fafafa] text-black">
                  <Compass className="size-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-heading text-2xl font-semibold text-black">
                  Vào cửa miễn phí 100%
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                  Tất cả các bảo tàng Smithsonian không thu phí vào cửa thường lệ. Bạn có thể tự do
                  ghé thăm mọi ngày trong năm từ 10:00 sáng.
                </p>
              </div>
              <p className="mt-6 border-t border-[#e5e5e5] pt-3 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#eb0400]">
                01 · Chính sách quốc gia
              </p>
            </div>

            <div className="gallery-sheet flex flex-col justify-between p-6 transition-colors hover:border-black">
              <div>
                <div className="inline-flex size-10 items-center justify-center border border-[#d7d7d7] bg-[#fafafa] text-black">
                  <Footprints className="size-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-heading text-2xl font-semibold text-black">
                  Lộ trình đi bộ liên hoàn
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                  Khoảng cách giữa các viện bảo tàng chỉ từ 3–8 phút đi bộ thong dong dọc bãi cỏ
                  xanh ngát. Bạn có thể dễ dàng khám phá 2–3 bảo tàng trong một ngày.
                </p>
              </div>
              <p className="mt-6 border-t border-[#e5e5e5] pt-3 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#eb0400]">
                02 · 3–8 phút di chuyển
              </p>
            </div>

            <div className="gallery-sheet flex flex-col justify-between p-6 transition-colors hover:border-black">
              <div>
                <div className="inline-flex size-10 items-center justify-center border border-[#d7d7d7] bg-[#fafafa] text-black">
                  <Info className="size-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-heading text-2xl font-semibold text-black">
                  An ninh &amp; Tiện ích
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                  Mọi du khách đều qua cổng kiểm soát kim loại và quét túi xách tại sảnh. Nên mang
                  hành lý gọn nhẹ để thủ tục vào cửa diễn ra nhanh chóng.
                </p>
              </div>
              <p className="mt-6 border-t border-[#e5e5e5] pt-3 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#eb0400]">
                03 · Quy trình tiêu chuẩn
              </p>
            </div>
          </div>
        </section>

        {/* Museum Directory Grid */}
        <section
          id="cum-bao-tang"
          className="mt-16 scroll-mt-32"
          aria-labelledby="mall-directory-heading"
        >
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4 border-t-2 border-black pt-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#eb0400]">
                Sơ đồ điểm đến
              </p>
              <h2
                id="mall-directory-heading"
                className="mt-1 font-heading text-3xl font-semibold text-black md:text-4xl"
              >
                Quần thể 6 Bảo tàng National Mall
              </h2>
            </div>

            <Link href="/dat-ve" className="gallery-action">
              Đặt vé một lượt
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <p className="mb-8 border-y border-[#e5e5e5] bg-[#fafafa] px-4 py-2.5 font-mono text-[11px] tracking-wider text-stone-600">
            Phía Bắc: Constitution Ave · Phía Nam: Independence Ave · Phía Tây: Đài tưởng niệm
            Washington · Phía Đông: Tòa nhà Quốc hội U.S. Capitol
          </p>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {liveMuseums.map((m, idx) => {
              const hasExhibitionPage = DEDICATED_MUSEUM_SLUGS.has(m.slug)
              const detailHref = hasExhibitionPage
                ? `/bao-tang/${m.slug}`
                : `/cua-hang?museum=${m.slug}`
              const detailLabel = hasExhibitionPage ? "Xem triển lãm" : "Xem quà lưu niệm"

              return (
                <article
                  key={m.slug}
                  className="gallery-sheet group flex flex-col justify-between overflow-hidden transition-colors hover:border-black"
                >
                  <div>
                    <Link
                      href={detailHref}
                      className="relative block aspect-[16/10] w-full overflow-hidden border-b border-[#e5e5e5] bg-stone-100"
                    >
                      <Image
                        src={m.image}
                        alt={m.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        sizes="(max-width:640px) 100vw, 33vw"
                      />
                      <span className="absolute left-3 top-3 bg-black/85 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </Link>

                    <div className="p-5">
                      <h3 className="font-heading text-2xl font-semibold leading-snug text-black transition-colors group-hover:text-[#eb0400]">
                        {m.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-stone-500">{m.nameEn}</p>

                      <div className="mt-4 space-y-1.5 text-xs text-stone-600">
                        <p className="flex items-center gap-1.5">
                          <MapPin className="size-3.5 shrink-0 text-[#eb0400]" aria-hidden="true" />
                          <span className="truncate">{m.address}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Clock className="size-3.5 shrink-0 text-stone-500" aria-hidden="true" />
                          <span>
                            {m.opens} – {m.closes} (Hàng ngày)
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#e5e5e5] bg-[#fafafa] px-5 py-3 text-xs">
                    <Link
                      href={detailHref}
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-wider text-black transition-colors hover:text-[#eb0400]"
                    >
                      {detailLabel} <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      href={`/dat-ve?museum=${m.slug}`}
                      className="bg-black px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#eb0400]"
                    >
                      Đặt vé
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* Metro & Transportation Section */}
        <section className="mt-16 border-t-2 border-black pt-6" aria-labelledby="metro-heading">
          <div className="flex items-center gap-3">
            <TrainTrack className="size-5 text-black" aria-hidden="true" />
            <h2
              id="metro-heading"
              className="font-heading text-2xl font-semibold text-black md:text-3xl"
            >
              Tuyến tàu điện ngầm Metro tiếp cận
            </h2>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">
            Hệ thống Washington Metro kết nối thẳng vào cụm bảo tàng, tàu chạy liên tục 6–10
            phút/chuyến.
          </p>

          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {MALL_STATIONS.map((st, i) => (
              <div
                key={st.name}
                className="gallery-sheet bg-[#fafafa] p-5 transition-colors hover:border-black hover:bg-white"
              >
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#eb0400]">
                  Trạm Metro 0{i + 1}
                </span>
                <h3 className="mt-2 font-heading text-xl font-semibold text-black">{st.name}</h3>
                <p className="mt-2 text-xs leading-relaxed text-stone-600">{st.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
