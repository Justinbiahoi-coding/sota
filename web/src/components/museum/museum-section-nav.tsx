"use client"

import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import "./museum-section-nav.css"

const sections = [
  { id: "thong-tin-tham-quan", label: "Giờ mở cửa" },
  { id: "trien-lam", label: "Triển lãm" },
  { id: "cam-nang", label: "Cẩm nang" },
  { id: "truoc-gio-di", label: "Chọn giờ đi" },
  { id: "qua-luu-niem", label: "Quà lưu niệm" },
  { id: "so-luu-but", label: "Sổ lưu bút" },
]

/** A bar that follows you down a museum page: where you are, how far you have read, and the ticket link. */
export function MuseumSectionNav({
  bookingHref,
  bookingLabel,
}: { bookingHref: string; bookingLabel: string }) {
  const [current, setCurrent] = useState(sections[0].id)
  const bar = useRef<HTMLElement>(null)

  useEffect(() => {
    const page = bar.current?.parentElement
    if (!page) return
    let frame = 0
    const measure = () => {
      frame = 0
      const box = page.getBoundingClientRect()
      const distance = box.height - window.innerHeight
      const read = distance > 0 ? Math.min(Math.max(-box.top / distance, 0), 1) : 0
      bar.current?.style.setProperty("--read", read.toFixed(4))
      // the last section whose top has passed the upper third of the window
      const line = window.innerHeight * 0.34
      let seen = sections[0].id
      for (const { id } of sections) {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        if (top !== undefined && top <= line) seen = id
      }
      setCurrent(seen)
    }
    const queue = () => {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener("scroll", queue, { passive: true })
    window.addEventListener("resize", queue)
    return () => {
      window.removeEventListener("scroll", queue)
      window.removeEventListener("resize", queue)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <nav ref={bar} className="sota-page-nav" aria-label="Các phần của trang">
      <div className="gallery-wrap sota-page-nav__inner">
        <ul>
          {sections.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={current === id ? "location" : undefined}>
                {label}
              </a>
            </li>
          ))}
        </ul>
        <Link href={bookingHref} className="sota-page-nav__book">
          {bookingLabel} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </nav>
  )
}
