"use client"

import { Pause, Play } from "lucide-react"
import { useEffect, useRef, useState } from "react"

export type MuseumFilm = { src: string; poster: string; title: string }

export function MuseumFilmPlayer({ film }: { film: MuseumFilm }) {
  const media = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    const video = media.current
    if (!video || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause()
    })
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  async function toggle() {
    const video = media.current
    if (!video) return
    if (!video.paused) {
      video.pause()
      return
    }
    setError(false)
    try {
      if (video.error) video.load()
      await video.play()
    } catch {
      setError(true)
    }
  }

  return (
    <figure className="sota-museum-film">
      <video
        ref={media}
        aria-label={film.title}
        src={film.src}
        poster={film.poster}
        muted
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setError(true)}
      />
      <figcaption>
        <span>{film.title}</span>
        <button type="button" className="sota-film-toggle" onClick={toggle}>
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {playing ? "Tạm dừng" : "Phát đoạn phim"}
        </button>
      </figcaption>
      {error && (
        <p className="sota-film-error" role="status">
          Chưa phát được đoạn phim. Bạn có thể thử lại.
        </p>
      )}
    </figure>
  )
}
