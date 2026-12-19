"use client"

import { useVisitClock } from "@/components/site/use-visit-clock"
import {
  type CrowdDay,
  crowdHours,
  crowdSummary,
  crowdWord,
  getWashingtonTime,
  museumAccents,
  museumFacts,
} from "@/lib/discovery"
import { type MuseumVisit, getWashingtonDate } from "@/lib/museum-visit"
import { type CSSProperties, useState } from "react"
import "@/components/home/discovery.css"

function isWeekend(date: string) {
  const day = new Date(`${date}T12:00:00Z`).getUTCDay()
  return day === 0 || day === 6
}

/** When to go, and three stories behind the objects. */
export function MuseumInsights({ museum }: { museum: MuseumVisit }) {
  const now = useVisitClock()
  const today = now ? getWashingtonDate(now) : null
  const [picked, setPicked] = useState<CrowdDay | null>(null)
  const day: CrowdDay = picked ?? (today && isWeekend(today) ? "weekend" : "weekday")
  const hours = crowdHours(museum, day)
  const { quietest, busiest } = crowdSummary(hours)
  const currentHour = now && picked === null ? Number(getWashingtonTime(now).slice(0, 2)) : null
  const [open, setOpen] = useState<number | null>(null)
  const accent = museumAccents[museum.slug]

  return (
    <section
      id="truoc-gio-di"
      className="gallery-wrap sota-editorial-section"
      aria-labelledby="insights-title"
      style={{ "--accent": accent.accent, "--accent-soft": accent.soft } as CSSProperties}
    >
      <div className="sota-section-heading">
        <h2 id="insights-title">Chọn giờ và chuyện bên lề</h2>
      </div>
      <div className="sota-insights" data-reveal="group">
        <div className="sota-crowd">
          <div className="sota-crowd__head">
            <h3>Lúc nào vắng khách?</h3>
            <fieldset className="sota-segmented" aria-label="Loại ngày">
              {(
                [
                  ["weekday", "Ngày thường"],
                  ["weekend", "Cuối tuần"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={day === value}
                  onClick={() => setPicked(value)}
                >
                  {label}
                </button>
              ))}
            </fieldset>
          </div>

          <div
            className="sota-crowd__bars"
            role="img"
            aria-label={`Mức đông khách ước tính ${day === "weekend" ? "cuối tuần" : "ngày thường"}: ${hours
              .map(({ label, level }) => `${label} ${crowdWord(level).toLowerCase()}`)
              .join(", ")}`}
          >
            {hours.map(({ hour, label, level }) => (
              <div
                key={label}
                className="sota-crowd__bar"
                data-now={hour === currentHour || undefined}
                style={{ "--level": level } as CSSProperties}
                title={`${label}: ${crowdWord(level)}`}
              >
                <span />
              </div>
            ))}
          </div>
          <div className="sota-crowd__labels" aria-hidden="true">
            {hours.map(({ label }) => (
              <span key={label}>{label.slice(0, 2)}h</span>
            ))}
          </div>

          <dl className="sota-crowd__summary">
            <div>
              <dt>Vắng nhất</dt>
              <dd>
                {quietest.label}–{String(quietest.hour + 1).padStart(2, "0")}:00
              </dd>
            </div>
            <div>
              <dt>Đông nhất</dt>
              <dd>
                {busiest.label}–{String(busiest.hour + 1).padStart(2, "0")}:00
              </dd>
            </div>
          </dl>
          <p className="sota-crowd__note">
            Ước tính theo xu hướng chung của khách tham quan, không phải số liệu trực tiếp. Mùa hè,
            dịp lễ và các đợt học sinh tham quan thường đông hơn.
          </p>
        </div>

        <div className="sota-facts">
          <h3>Bạn có biết?</h3>
          <p>Chạm vào từng thẻ để lật.</p>
          {museumFacts[museum.slug].map((fact, index) => {
            const flipped = open === index
            return (
              <button
                key={fact.question}
                type="button"
                className="sota-fact"
                aria-expanded={flipped}
                onClick={() => setOpen(flipped ? null : index)}
              >
                <span className="sota-fact__inner">
                  <span className="sota-fact__face sota-fact__face--front" aria-hidden={flipped}>
                    <strong>{fact.question}</strong>
                    <span className="sota-fact__hint">Lật để xem câu trả lời</span>
                  </span>
                  <span className="sota-fact__face sota-fact__face--back" aria-hidden={!flipped}>
                    <span>{fact.answer}</span>
                    <span className="sota-fact__hint">Chạm để lật lại</span>
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
