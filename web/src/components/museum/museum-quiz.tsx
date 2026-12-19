"use client"

import { museumAccents, museumBySlug, quiz, quizReasons, scoreQuiz } from "@/lib/discovery"
import { museumGuides } from "@/lib/museum-guides"
import { museumPhotographs, museumVisits } from "@/lib/museum-visit"
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  Clock3,
  HeartHandshake,
  Hourglass,
  RotateCcw,
  Sun,
  User,
  Users,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import {
  type CSSProperties,
  type ComponentType,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react"
import "./museum-quiz.css"

const OPTION_META: Record<
  string,
  { icon: ComponentType<{ size?: number; "aria-hidden"?: boolean }>; hint: string }
> = {
  "Có trẻ nhỏ đi cùng": { icon: Baby, hint: "Không gian rộng, nhiều mô hình lớn và dễ hiểu." },
  "Nhóm bạn": { icon: Users, hint: "Đa dạng góc chụp đẹp, dễ tách hoặc đi cùng nhau." },
  "Một mình, muốn yên tĩnh": { icon: User, hint: "Nhịp xem chậm, phòng trưng bày lắng đọng." },
  "Ông bà, bố mẹ": {
    icon: HeartHandshake,
    hint: "Nhiều ghế nghỉ, câu chuyện gần gũi theo thời gian.",
  },
  "Dưới một giờ": { icon: Clock3, hint: "Tập trung một vài điểm nhấn tiêu biểu." },
  "Khoảng hai giờ": { icon: Hourglass, hint: "Đủ đi trọn tuyến tham quan chính." },
  "Nửa ngày trở lên": { icon: Sun, hint: "Thong thả qua nhiều tầng và các sảnh phụ." },
}

/** Four quick questions that end in a museum, a one-hour route and a booking link. */
export function MuseumQuiz() {
  const [answers, setAnswers] = useState<number[]>([])
  const card = useRef<HTMLDivElement>(null)
  const done = answers.length === quiz.length
  const question = quiz[answers.length]

  const moved = useRef(false)
  useEffect(() => {
    if (moved.current) card.current?.focus({ preventScroll: true })
  }, [answers.length])

  function answer(choice: number) {
    moved.current = true
    setAnswers((current) => [...current, choice])
  }
  function back() {
    moved.current = true
    setAnswers((current) => current.slice(0, -1))
  }
  function restart() {
    moved.current = true
    setAnswers([])
  }
  function pick(event: KeyboardEvent<HTMLDivElement>) {
    const choice = Number(event.key) - 1
    if (Number.isInteger(choice) && choice >= 0 && choice < question.options.length) {
      event.preventDefault()
      answer(choice)
    }
  }

  const ranking = done ? scoreQuiz(answers) : []
  const winner = ranking[0] ? museumBySlug(ranking[0].slug) : null
  const runnerUp = ranking[1] ? museumBySlug(ranking[1].slug) : null
  const leaning = scoreQuiz(answers)
  const top = leaning[0].score
  const frontRunner = top > 0 ? museumBySlug(leaning[0].slug) : null

  return (
    <section
      id="trac-nghiem"
      className="sota-quiz"
      aria-labelledby="quiz-title"
      style={
        winner ? ({ "--accent": museumAccents[winner.slug].accent } as CSSProperties) : undefined
      }
    >
      <div className="gallery-wrap sota-quiz__inner">
        <div className="sota-quiz__intro">
          <p className="sota-quiz__eyebrow">TRẮC NGHIỆM CHỌN LỘ TRÌNH</p>
          <h2 id="quiz-title">Bạn hợp với bảo tàng nào?</h2>
          <p>
            Bốn câu hỏi, chưa tới một phút. Sota gợi ý nơi nên ghé trước và một lộ trình một giờ.
          </p>

          <ul className="sota-quiz__meter" aria-hidden="true">
            {museumVisits.map(({ slug, name }) => {
              const score = leaning.find((entry) => entry.slug === slug)?.score ?? 0
              return (
                <li
                  key={slug}
                  data-lead={(top > 0 && score === top) || undefined}
                  style={
                    {
                      "--accent": museumAccents[slug].accent,
                      "--fill": top > 0 ? score / top : 0,
                    } as CSSProperties
                  }
                >
                  <span />
                  {name}
                </li>
              )
            })}
          </ul>

          {!winner && (
            <div className="sota-quiz__preview" aria-hidden="true">
              <div className="sota-quiz__preview-photo">
                <Image
                  src={
                    frontRunner
                      ? museumPhotographs[frontRunner.slug].src
                      : museumPhotographs["hang-khong-vu-tru"].src
                  }
                  alt=""
                  fill
                  sizes="(min-width: 960px) 24vw, 1px"
                />
              </div>
              <p>
                {frontRunner
                  ? `Đang nghiêng về: ${frontRunner.name}`
                  : "Sáu bảo tàng trên National Mall đều mở cửa miễn phí."}
              </p>
            </div>
          )}
        </div>

        {winner ? (
          <div ref={card} tabIndex={-1} className="sota-quiz__result" aria-live="polite">
            <div className="sota-quiz__result-photo">
              <Image
                src={museumPhotographs[winner.slug].src}
                alt={museumPhotographs[winner.slug].alt}
                fill
                sizes="(min-width: 960px) 30vw, 92vw"
              />
            </div>
            <div className="sota-quiz__result-copy">
              <p className="sota-quiz__count">Nơi nên ghé trước</p>
              <h3>{winner.name}</h3>
              <p>{quizReasons[winner.slug]}</p>
              <div className="sota-quiz__route">
                <p>{museumGuides[winner.slug].routes[0].title}, trong một giờ</p>
                <ol>
                  {museumGuides[winner.slug].routes[0].stops.map((stop) => (
                    <li key={stop}>{stop}</li>
                  ))}
                </ol>
              </div>
              <div className="sota-quiz__actions">
                <Link href={`/dat-ve?museum=${winner.slug}`} className="gallery-action">
                  {"timedEntry" in winner && winner.timedEntry
                    ? "Đặt vé theo giờ"
                    : "Lên lịch tham quan"}
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link href={winner.detail} className="sota-quiz__link">
                  Xem bảo tàng <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              {runnerUp && (
                <p className="sota-quiz__runner">Còn thời gian? Ghé tiếp {runnerUp.name}.</p>
              )}
              <button type="button" className="sota-quiz__link" onClick={restart}>
                <RotateCcw size={16} aria-hidden="true" /> Làm lại
              </button>
            </div>
          </div>
        ) : (
          <div
            ref={card}
            tabIndex={-1}
            className="sota-quiz__card"
            key={question.id}
            onKeyDown={pick}
          >
            <div className="sota-quiz__stepbar">
              <p className="sota-quiz__count">
                Câu {answers.length + 1} / {quiz.length}
              </p>
              <div className="sota-quiz__segments" aria-hidden="true">
                {quiz.map((step, index) => (
                  <span key={step.id} data-active={index <= answers.length || undefined} />
                ))}
              </div>
            </div>
            <h3>{question.question}</h3>
            <div className="sota-quiz__options" data-count={question.options.length}>
              {question.options.map((option, index) => {
                const meta = OPTION_META[option.label]
                const Icon = meta?.icon
                return (
                  <button
                    key={option.label}
                    type="button"
                    className="sota-quiz__option"
                    data-photo={option.image ? true : undefined}
                    onClick={() => answer(index)}
                  >
                    {option.image && (
                      <span className="sota-quiz__option-photo">
                        <Image
                          src={option.image}
                          alt=""
                          fill
                          sizes="(min-width: 960px) 22vw, 46vw"
                        />
                      </span>
                    )}
                    <span className="sota-quiz__key" aria-hidden="true">
                      {index + 1}
                    </span>
                    {!option.image && Icon ? (
                      <span className="sota-quiz__option-body">
                        <span className="sota-quiz__option-icon" aria-hidden="true">
                          <Icon size={20} aria-hidden={true} />
                        </span>
                        <span className="sota-quiz__label">{option.label}</span>
                        {meta?.hint && <span className="sota-quiz__hint">{meta.hint}</span>}
                      </span>
                    ) : (
                      <span className="sota-quiz__label">{option.label}</span>
                    )}
                  </button>
                )
              })}
            </div>
            {answers.length > 0 && (
              <button type="button" className="sota-quiz__link sota-quiz__back" onClick={back}>
                <ArrowLeft size={16} aria-hidden="true" /> Câu trước
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
