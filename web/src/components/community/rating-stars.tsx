"use client"

import { RATING_WORDS, STARS, averageText } from "@/lib/guestbook"
import { Star } from "lucide-react"
import { useState } from "react"
import "./rating-stars.css"

/** Five stars filled up to an average, for reading only. */
export function StarRow({ value, label }: { value: number | null; label?: string }) {
  const filled = `${Math.min(Math.max(value ?? 0, 0), 5) * 20}%`
  return (
    <span
      className="sota-stars"
      role="img"
      aria-label={
        label ?? (value === null ? "Chưa có đánh giá" : `${averageText(value)} trên 5 sao`)
      }
    >
      <span className="sota-stars__row">
        {STARS.map((star) => (
          <Star key={star} aria-hidden="true" />
        ))}
      </span>
      <span className="sota-stars__lit" style={{ width: filled }}>
        <span className="sota-stars__row">
          {STARS.map((star) => (
            <Star key={star} aria-hidden="true" />
          ))}
        </span>
      </span>
    </span>
  )
}

/** Five stars to choose from. Arrow keys move between them, as in any group of radio buttons. */
export function RatingInput({
  name,
  value,
  busy,
  onRate,
}: { name: string; value: number | null; busy: boolean; onRate: (stars: number) => void }) {
  const [pointed, setPointed] = useState(0)
  const lit = pointed || value || 0

  return (
    <fieldset className="sota-rate" data-busy={busy}>
      <legend>{value ? "Bạn đã chấm" : "Bạn chấm mấy sao?"}</legend>
      {/* leaving the row only clears the preview; the radios inside carry the interaction */}
      <div className="sota-rate__stars" onPointerLeave={() => setPointed(0)}>
        {STARS.map((stars) => (
          <label key={stars} data-lit={stars <= lit} onPointerEnter={() => setPointed(stars)}>
            <input
              type="radio"
              name={name}
              value={stars}
              checked={value === stars}
              disabled={busy}
              onChange={() => onRate(stars)}
            />
            <Star aria-hidden="true" />
            <span className="sr-only">{`${stars} sao: ${RATING_WORDS[stars]}`}</span>
          </label>
        ))}
      </div>
      <output className="sota-rate__word">
        {lit ? RATING_WORDS[lit] : "Chạm vào một ngôi sao"}
      </output>
    </fieldset>
  )
}
