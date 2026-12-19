"use client"

import { useVisitClock } from "@/components/site/use-visit-clock"
import { crowdHours, crowdSummary, crowdWord, getOpenState, museumAccents } from "@/lib/discovery"
import {
  getMuseumHours,
  getWashingtonDate,
  museumPhotographs,
  museumVisits,
} from "@/lib/museum-visit"
import { BOOKING_WINDOW_DAYS, getLatestVisitDate, getVisitSchedule } from "@/lib/visit-schedule"
import { ArrowRight, ArrowUpRight, MapPin, Ticket } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { type CSSProperties, useState } from "react"
import "./visit-planner.css"

const QUICK_DAYS = 14
const weekday = new Intl.DateTimeFormat("vi-VN", { weekday: "short", timeZone: "UTC" })
const dayMonth = new Intl.DateTimeFormat("vi-VN", {
  day: "numeric",
  month: "numeric",
  timeZone: "UTC",
})

function addDays(date: string, offset: number) {
  const next = new Date(`${date}T00:00:00Z`)
  next.setUTCDate(next.getUTCDate() + offset)
  return next.toISOString().slice(0, 10)
}

function isWeekend(date: string) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay()
  return day === 0 || day === 6
}

export function VisitPlanner({ initialMuseum }: { initialMuseum: string }) {
  const [selection, setSelection] = useState(initialMuseum)
  const [behind, setBehind] = useState<string | null>(null)
  const [requestedDate, setRequestedDate] = useState<string>()
  const now = useVisitClock()
  const today = now ? getWashingtonDate(now) : ""
  const date = requestedDate ?? today
  const museum = museumVisits.find(({ slug }) => slug === selection) ?? museumVisits[0]
  const schedule = now ? getVisitSchedule(museum, date, now) : undefined
  const timedEntry = "timedEntry" in museum && museum.timedEntry
  const photo = museumPhotographs[museum.slug]
  const accent = museumAccents[museum.slug]

  function choose(slug: string) {
    if (slug === museum.slug) return
    setBehind(museum.slug)
    setSelection(slug)
  }

  const days = today
    ? Array.from({ length: QUICK_DAYS }, (_, offset) => addDays(today, offset))
    : []
  const openHour = schedule?.hours ? Number(schedule.hours.opens.slice(0, 2)) : null
  const crowd =
    schedule?.hours && !schedule.issue && openHour !== null
      ? crowdHours(museum, isWeekend(date) ? "weekend" : "weekday").filter(
          ({ hour }) => hour >= openHour
        )
      : []
  const quiet = crowd.length > 1 ? crowdSummary(crowd).quietest : null
  const live = now && date === today ? getOpenState(museum, now) : null

  return (
    <div
      className="sota-bk-root sota-plan gallery-page"
      style={{ "--accent": accent.accent, "--accent-soft": accent.soft } as CSSProperties}
    >
      <header className="sota-plan__hero">
        <div className="sota-plan__stage">
          {behind && (
            <div className="sota-plan__photo" key={`behind-${behind}`} aria-hidden="true">
              <Image
                src={museumPhotographs[behind as typeof museum.slug].src}
                alt=""
                fill
                sizes="100vw"
              />
            </div>
          )}
          <div className="sota-plan__photo" key={photo.src} data-wipe={behind ? true : undefined}>
            <Image src={photo.src} alt={photo.alt} fill sizes="100vw" preload />
          </div>
        </div>
        <div className="sota-bk-wrap sota-plan__hero-inner gallery-enter" data-enter>
          <h1 className="sota-bk-title">
            Lên lịch <em>tham quan</em>
          </h1>
          <p className="sota-bk-lead">
            Chọn bảo tàng và ngày đi. Sota cho bạn biết giờ mở cửa, lúc nào vắng, lối vào và có cần
            vé hay không.
          </p>
        </div>
      </header>

      <div className="sota-bk-wrap sota-plan__body">
        <div className="sota-plan__steps">
          <fieldset className="sota-plan__step">
            <legend>
              <span aria-hidden="true">1</span> Bạn muốn đi đâu?
            </legend>
            <div className="sota-plan__museums">
              {museumVisits.map((option) => (
                <label
                  key={option.slug}
                  className="sota-plan__museum"
                  style={{ "--tile-accent": museumAccents[option.slug].accent } as CSSProperties}
                >
                  <input
                    type="radio"
                    name="visit-museum"
                    value={option.slug}
                    checked={option.slug === museum.slug}
                    onChange={() => choose(option.slug)}
                  />
                  <span className="sota-plan__museum-photo">
                    <Image
                      src={museumPhotographs[option.slug].src}
                      alt=""
                      fill
                      sizes="(min-width: 960px) 18vw, 44vw"
                    />
                  </span>
                  <span className="sota-plan__museum-name">{option.name}</span>
                  <span className="sota-plan__museum-entry">
                    {"timedEntry" in option && option.timedEntry
                      ? "Cần vé theo giờ"
                      : "Vào thẳng, không cần vé"}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <section className="sota-plan__step" aria-labelledby="visit-date-title">
            <h2 id="visit-date-title">
              <span aria-hidden="true">2</span> Ngày nào?
            </h2>
            {/* biome-ignore lint/a11y/useSemanticElements: a fieldset here would nest a second legend inside the step */}
            <div
              className="sota-plan__days"
              role="group"
              aria-label="Hai tuần tới"
              aria-busy={!today}
            >
              {days.map((day, index) => {
                const hours = getMuseumHours(museum, day)
                return (
                  <button
                    key={day}
                    type="button"
                    className="sota-plan__day"
                    aria-pressed={day === date}
                    data-closed={!hours || undefined}
                    data-weekend={isWeekend(day) || undefined}
                    onClick={() => setRequestedDate(day)}
                  >
                    <span>
                      {index === 0 ? "Hôm nay" : weekday.format(new Date(`${day}T00:00:00Z`))}
                    </span>
                    <strong>{dayMonth.format(new Date(`${day}T00:00:00Z`))}</strong>
                    <span>{hours ? `từ ${hours.opens}` : "Đóng cửa"}</span>
                  </button>
                )
              })}
            </div>
            <label className="sota-plan__date">
              Ngày tham quan · giờ Washington, D.C.
              <input
                type="date"
                min={today}
                max={today ? getLatestVisitDate(today) : undefined}
                value={date}
                onChange={(event) => setRequestedDate(event.target.value)}
              />
            </label>
          </section>
        </div>

        <section aria-labelledby="visit-result-title" className="sota-plan__result">
          <p className="sota-plan__result-step">
            <span aria-hidden="true">3</span> Ngày của bạn
          </p>
          <h2 id="visit-result-title" key={museum.slug}>
            {museum.name}
          </h2>
          <p className="sota-plan__result-en">{museum.nameEn}</p>

          <output className="sota-plan__hours" data-issue={schedule?.issue}>
            {schedule?.issue === "closed"
              ? "Đóng cửa ngày 25/12. Vui lòng chọn ngày khác."
              : schedule?.issue === "invalid"
                ? "Vui lòng chọn ngày hôm nay hoặc một ngày trong tương lai."
                : schedule?.issue === "too_far"
                  ? `Vé được mở trước tối đa ${BOOKING_WINDOW_DAYS} ngày. Vui lòng chọn ngày gần hơn.`
                  : schedule?.hours
                    ? `${schedule.hours.opens}–${schedule.hours.closes}`
                    : museum.hours}
          </output>
          {live && !schedule?.issue && (
            <p className="sota-plan__live" data-state={live.state}>
              {live.state === "open"
                ? `Đang mở, còn ${Math.floor(live.minutesLeft / 60)} giờ ${live.minutesLeft % 60} phút`
                : live.state === "later"
                  ? `Hôm nay mở lúc ${live.opens}`
                  : "Hôm nay đã đóng cửa"}
            </p>
          )}

          {crowd.length > 1 && (
            <div className="sota-plan__crowd">
              <div
                className="sota-plan__bars"
                role="img"
                aria-label={`Mức đông khách ước tính: ${crowd.map(({ label, level }) => `${label} ${crowdWord(level).toLowerCase()}`).join(", ")}`}
              >
                {crowd.map(({ label, level }) => (
                  <span
                    key={label}
                    style={{ "--level": level } as CSSProperties}
                    data-quiet={label === quiet?.label || undefined}
                  />
                ))}
              </div>
              <p>
                {quiet && (
                  <>
                    Vắng nhất khoảng <strong>{quiet.label}</strong>.{" "}
                  </>
                )}
                Ước tính theo xu hướng chung, không phải số liệu trực tiếp.
              </p>
            </div>
          )}

          <dl className="sota-plan__facts">
            <div>
              <dt>
                <MapPin size={16} aria-hidden="true" /> Lối vào
              </dt>
              <dd>{museum.entrance}</dd>
            </div>
            <div>
              <dt>
                <Ticket size={16} aria-hidden="true" /> Vào cửa
              </dt>
              <dd>{museum.entry}</dd>
            </div>
          </dl>

          <a href={museum.official} className="gallery-action sota-bk-btn-primary">
            {timedEntry ? "Lấy vé miễn phí trên Smithsonian" : "Xem hướng dẫn tham quan"}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <div className="sota-plan__more">
            <Link href={museum.detail} className="sota-link">
              Xem trang bảo tàng <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/kham-pha#mot-ngay" className="sota-link">
              Ghép nhiều bảo tàng <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>

      <div className="sota-bk-wrap">
        <div className="sota-plan__note">
          <p>SOTA là đồ án. Vé thử nghiệm dùng để xem quy trình và mã QR minh họa.</p>
          <Link
            href={`/dat-ve?mode=demo&museum=${museum.slug}`}
            className="gallery-link inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
          >
            Thử quy trình đặt vé
          </Link>
        </div>
      </div>
    </div>
  )
}
