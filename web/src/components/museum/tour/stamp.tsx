import type { MuseumVisit } from "@/lib/museum-visit"
import type { ReactNode } from "react"
import "./stamp.css"

type Slug = MuseumVisit["slug"]

const stamps: Record<Slug, { ring: string; mark: ReactNode }> = {
  "lich-su-tu-nhien": {
    ring: "LỊCH SỬ TỰ NHIÊN",
    mark: (
      <path d="M60 60c0-3 4-3 4 .500 0 5-9 5-9-1.500 0-8 14-8 14 2 0 12-20 12-20-2.500 0-16 27-16 27 3.500 0 19-33 18-33-5" />
    ),
  },
  "hang-khong-vu-tru": {
    ring: "HÀNG KHÔNG VŨ TRỤ",
    mark: (
      <path d="M60 38c7 6 9 15 8 26H52c-1-11 1-20 8-26ZM52 58l-7 9v7l8-4M68 58l7 9v7l-8-4M56 70v9M64 70v9M60 52.500a3 3 0 1 0 .01 0" />
    ),
  },
  "lich-su-hoa-ky": {
    ring: "LỊCH SỬ HOA KỲ",
    mark: (
      <path d="m60 39 5.200 13.600 14.500.800-11.300 9.100 3.800 14.100L60 68.600l-12.200 8 3.800-14.100-11.300-9.100 14.500-.800Z" />
    ),
  },
  "phong-tranh-chan-dung": {
    ring: "PHÒNG TRANH CHÂN DUNG",
    mark: <path d="M44 38h32v42H44ZM50 80v-4c0-6 4-9 10-9s10 3 10 9v4M60 48a7 8 0 1 0 .01 0" />,
  },
  hirshhorn: {
    ring: "BẢO TÀNG HIRSHHORN",
    mark: (
      <path d="M60 39a20 20 0 1 0 .01 0M60 49a10 10 0 1 0 .01 0M46 73v6M74 73v6M53 78v4M67 78v4" />
    ),
  },
  "nghe-thuat-chau-a": {
    ring: "NGHỆ THUẬT CHÂU Á",
    mark: (
      <path d="M60 40c8 9 8 20 0 32-8-12-8-23 0-32ZM55 47c-8 1-11 7-9 15 2 6 7 9 14 10M65 47c8 1 11 7 9 15-2 6-7 9-14 10M45 57c-6 2-8 6-5 11 4 5 11 5 20 4M75 57c6 2 8 6 5 11-4 5-11 5-20 4M44 79h32" />
    ),
  },
}

/** A rubber stamp for the visitor's passport. Without a date it is only an outline waiting to be filled. */
export function TourStamp({ slug, name, date }: { slug: Slug; name: string; date?: string }) {
  const { ring, mark } = stamps[slug]
  const arc = "stamp-" + slug
  return (
    <svg
      className="sota-stamp"
      data-museum={slug}
      data-filled={date ? "" : undefined}
      viewBox="0 0 120 120"
      role="img"
      aria-label={
        date
          ? `Con dấu ${name}, ngày ${date.split("-").reverse().join(".")}`
          : `Chưa có con dấu ${name}`
      }
    >
      <circle cx="60" cy="60" r="56" />
      {date && <circle cx="60" cy="60" r="52.500" strokeWidth=".8" />}
      <g
        strokeLinecap="round"
        strokeLinejoin="round"
        transform={date ? "translate(0 -2)" : undefined}
      >
        {mark}
      </g>
      {date && (
        <g className="sota-stamp__text">
          <path id={arc} d="M17.500 60a42.500 42.500 0 0 1 85 0" stroke="none" />
          <text>
            <textPath href={"#" + arc} startOffset="50%" textAnchor="middle">
              {ring}
            </textPath>
          </text>
          <text x="60" y="96" textAnchor="middle">
            {date.split("-").reverse().join(".")}
          </text>
        </g>
      )}
    </svg>
  )
}
