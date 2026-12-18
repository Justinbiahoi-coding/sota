import Image from "next/image"
import type { CSSProperties } from "react"
import { stopById } from "./hall-plan"

/** Five works for the wall, widest in the middle. */
const HANGING = [
  "lich-su-tu-nhien-1",
  "hang-khong-vu-tru-2",
  "nghe-thuat-chau-a-0",
  "lich-su-hoa-ky-0",
  "phong-tranh-chan-dung-0",
].flatMap((id) => stopById(id) ?? [])

/** A stretch of gallery wall with five framed works above an oak floor. Purely a picture of what waits inside. */
export function HallWall({ eager = false }: { eager?: boolean }) {
  return (
    <>
      <div className="sota-hall-intro__wall" aria-hidden="true">
        {HANGING.map((work, index) => (
          <span
            key={work.id}
            className="sota-hall-intro__frame"
            style={
              { "--depth": `${(index - 2) * 0.5 + (index % 2 ? 1.1 : 0.7)}rem` } as CSSProperties
            }
          >
            <Image
              src={work.image}
              alt=""
              fill
              sizes="(min-width: 900px) 24vw, 44vw"
              priority={eager && index === 2}
            />
          </span>
        ))}
      </div>
      <div className="sota-hall-intro__floor" aria-hidden="true" />
    </>
  )
}
