"use client"

import { useVisitClock } from "@/components/site/use-visit-clock"
import { getWashingtonDate, museumPhotographs, museumVisits } from "@/lib/museum-visit"
import { getVisitSchedule } from "@/lib/visit-schedule"
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"

export function VisitPlanner({ initialMuseum }: { initialMuseum: string }) {
  const [selection, setSelection] = useState(initialMuseum)
  const [requestedDate, setRequestedDate] = useState<string>()
  const now = useVisitClock()
  const today = now ? getWashingtonDate(now) : ""
  const date = requestedDate ?? today
  const museum = museumVisits.find(({ slug }) => slug === selection) ?? museumVisits[0]
  const schedule = now ? getVisitSchedule(museum, date, now) : undefined
  const timedEntry = "timedEntry" in museum && museum.timedEntry
  const photo = museumPhotographs[museum.slug]

  return (
    <div className="sota-bk-root gallery-page">
      <header className="sota-bk-hero">
        <div className="sota-bk-wrap">
          <div className="sota-bk-hero-grid gallery-enter" data-enter>
            <div>
              <h1 className="sota-bk-title">
                Lên lịch <em>tham quan</em>
              </h1>
              <p className="sota-bk-lead">
                Kiểm tra giờ mở cửa, lối vào và yêu cầu vé của từng bảo tàng Smithsonian tại
                Washington, D.C.
              </p>
            </div>
            <div className="sota-bk-hero-window">
              <Image
                key={photo.src}
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 768px) 34vw, 90vw"
              />
            </div>
          </div>
        </div>
      </header>

      <div className="sota-bk-wrap">
        <div className="grid gap-5 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:py-12">
          <section
            aria-labelledby="visit-form-title"
            className="space-y-4 border-t-2 border-black pt-5"
          >
            <h2 id="visit-form-title" className="sota-bk-section-title">
              Chọn nơi đến
            </h2>
            <div className="grid gap-2 text-sm font-semibold text-black">
              <label htmlFor="visit-museum">Bảo tàng</label>
              <select
                id="visit-museum"
                value={museum.slug}
                onChange={(event) => setSelection(event.target.value)}
                className="min-h-11 w-full min-w-0 border border-[#d7d7d7] bg-white px-3 text-sm text-black"
              >
                {museumVisits.map(({ slug, name }) => (
                  <option key={slug} value={slug}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <label className="grid gap-2 text-sm font-semibold text-black">
              Ngày tham quan · giờ Washington, D.C.
              <input
                type="date"
                min={today}
                value={date}
                onChange={(event) => setRequestedDate(event.target.value)}
                className="min-h-11 w-full min-w-0 border border-[#d7d7d7] bg-white px-3 text-sm text-black"
              />
            </label>
          </section>

          <section
            aria-labelledby="visit-result-title"
            className="border border-[#d7d7d7] bg-white p-5 sm:p-7"
          >
            <h2 id="visit-result-title" className="sota-bk-section-title">
              {museum.name}
            </h2>
            <p className="mt-1 text-sm text-stone-600">{museum.nameEn}</p>
            <dl className="my-5 grid gap-4 border-y border-[#e5e5e5] py-4 text-sm text-black">
              <div>
                <dt className="flex items-center gap-2 font-semibold">
                  <CalendarDays size={16} aria-hidden="true" /> Giờ mở cửa
                </dt>
                <dd role="status" className="mt-1 pl-6 tabular-nums text-stone-700">
                  {schedule?.issue === "closed"
                    ? "Đóng cửa ngày 25/12. Vui lòng chọn ngày khác."
                    : schedule?.issue === "invalid"
                      ? "Vui lòng chọn ngày hôm nay hoặc một ngày trong tương lai."
                      : schedule?.hours
                        ? `${schedule.hours.opens}–${schedule.hours.closes}`
                        : museum.hours}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-2 font-semibold">
                  <MapPin size={16} aria-hidden="true" /> Lối vào
                </dt>
                <dd className="mt-1 pl-6 text-stone-700">{museum.entrance}</dd>
              </div>
            </dl>
            <p className="mb-3 text-sm font-semibold text-black">{museum.entry}</p>
            <a href={museum.official} className="gallery-action sota-bk-btn-primary">
              {timedEntry ? "Lấy vé miễn phí trên Smithsonian" : "Xem hướng dẫn tham quan"}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </section>
        </div>
        <div className="border-t border-[#d7d7d7] py-6 text-sm text-stone-700">
          <p>SOTA là đồ án. Vé thử nghiệm dùng để xem quy trình và mã QR minh họa.</p>
          <Link
            href={`/dat-ve?mode=demo&museum=${museum.slug}`}
            className="gallery-link mt-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
          >
            Thử quy trình đặt vé
          </Link>
        </div>
      </div>
    </div>
  )
}
