"use client"

import { Suspense, useCallback, useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import Image from "next/image"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Check } from "lucide-react"
import { api, ApiClientError } from "@/lib/api/client"
import { TIME_SLOTS, type TimeSlot } from "@/lib/api/types"
import {
  buildVisitIcsContent,
  DEFAULT_MUSEUMS,
  formatTicketPrice,
  formatVisitDate,
  getTodayUtcPlus7,
  isSelectionValid,
  museumFromApi,
  resolveInitialMuseumSlug,
  type PassMuseum,
} from "@/lib/booking-utils"
import { ticketSlotsByMuseum } from "@/lib/mock-data"
import { museumVisits } from "@/lib/museum-visit"
import {
  ConfirmStep,
  MuseumStep,
  ScheduleStep,
  TierStep,
  type BookingTier,
} from "@/components/booking/booking-steps"
import {
  TicketPassPreview,
  type PassReceipt,
} from "@/components/booking/ticket-pass-preview"
import "@/components/booking/booking-editorial.css"

const STEPS = ["Bảo tàng", "Ngày & giờ", "Loại vé", "Vé điện tử"]
const museumOrder = new Map<string, number>(museumVisits.map(({ slug }, index) => [slug, index]))

function BookingLinkSelection({ onMuseum }: { onMuseum: (slug: string) => void }) {
  const slug = useSearchParams().get("museum")
  useEffect(() => {
    if (slug) queueMicrotask(() => onMuseum(resolveInitialMuseumSlug(slug)))
  }, [slug, onMuseum])
  return null
}

export default function DatVePage() {
  const reduceMotion = useReducedMotion()
  const [step, setStep] = useState(0)
  const [options, setOptions] = useState<PassMuseum[]>(DEFAULT_MUSEUMS)
  const [loadingMuseums, setLoadingMuseums] = useState(true)
  const [selection, setSelection] = useState("")
  const [date, setDate] = useState("")
  const [today, setToday] = useState("")
  const [slot, setSlot] = useState<TimeSlot | null>(null)
  const [priceList, setPriceList] = useState<{
    museumId: string
    tiers: BookingTier[]
    failed?: boolean
  }>()
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [receipt, setReceipt] = useState<PassReceipt>()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)

  const [confirmedMuseum, setConfirmedMuseum] = useState<PassMuseum>()
  const bookingLock = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)

  const visit = options.find((museum) => museum.slug === selection)
  const museumId = visit?.id

  useEffect(() => {
    let active = true
    api.museums
      .list({ limit: 20 })
      .then(({ data }) => {
        if (!active || data.length === 0) return
        const museums = data.map(museumFromApi).sort((left, right) =>
          (museumOrder.get(left.slug) ?? museumOrder.size) - (museumOrder.get(right.slug) ?? museumOrder.size)
        )
        setOptions(museums)
      })
      .catch(() => {
        // Fallback smoothly to curated local museum catalogue
      })
      .finally(() => {
        if (active) setLoadingMuseums(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!museumId) return
    let active = true
    api.museums
      .ticketTypes(museumId)
      .then(({ data }) => {
        if (active) {
          setPriceList({
            museumId,
            tiers: data
              .filter((item) => item.is_available)
              .map(({ id, name, price }) => ({ id, name, price: Number(price) })),
          })
        }
      })
      .catch(() => {
        if (active) setPriceList({ museumId, tiers: [], failed: true })
      })
    return () => {
      active = false
    }
  }, [museumId])

  const demoPrice = visit ? (ticketSlotsByMuseum(visit.slug)[0]?.price ?? 0) : 0
  const tiers: BookingTier[] = museumId
    ? priceList?.museumId === museumId
      ? priceList.tiers
      : []
    : [
        { id: "adult", name: "Vé người lớn", price: demoPrice },
        { id: "child", name: "Vé trẻ em", price: Math.round(demoPrice / 2) },
      ]

  const selectedTiers = tiers.filter(({ id }) => (quantities[id] ?? 0) > 0)
  const total = selectedTiers.reduce(
    (sum, tier) => sum + tier.price * (quantities[tier.id] ?? 0),
    0
  )
  const totalTickets = selectedTiers.reduce((sum, tier) => sum + (quantities[tier.id] ?? 0), 0)

  const tierLines = selectedTiers.map((tier) => {
    const qty = quantities[tier.id] ?? 0
    return {
      id: tier.id,
      name: tier.name,
      qty,
      priceFormatted: formatTicketPrice(tier.price * qty, Boolean(museumId)),
    }
  })

  function go(nextStep: number) {
    if (nextStep === 1) {
      if (!isSelectionValid(options, selection)) return
      const currentDay = getTodayUtcPlus7()
      setToday(currentDay)
      if (!date || date < currentDay) setDate(currentDay)
      if (!slot) setSlot(TIME_SLOTS[0])
    }
    setStep(nextStep)
    setError("")
    requestAnimationFrame(() => heading.current?.focus())
  }

  const chooseMuseum = useCallback((slug: string) => {
    setSelection((prev) => {
      if (prev === slug) return prev
      setSlot(null)
      setQuantities({})
      return slug
    })
  }, [])

  function continueFromSchedule() {
    if (tiers.length === 0) return
    if (!totalTickets) setQuantities({ [tiers[0].id]: 1 })
    go(2)
  }

  async function confirm() {
    if (step !== 2 || !visit || !slot || date < today || !totalTickets || bookingLock.current) return
    setConfirmedMuseum(visit)
    bookingLock.current = true
    setSubmitting(true)
    setError("")
    try {
      if (museumId) {
        const { data } = await api.ticketOrders.create({
          museum_id: museumId,
          visit_date: date,
          time_slot: slot,
          items: selectedTiers.map(({ id }) => ({
            ticket_type_id: id,
            quantity: quantities[id],
          })),
        })
        setReceipt({
          code: data.order.entry_code,
          invoice: data.invoice.invoice_number,
          total: Number(data.order.total_amount),
          demo: false,
        })
      } else {
        const code = `BK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
        let saved: unknown = []
        try {
          saved = JSON.parse(localStorage.getItem("sota_tickets") ?? "[]")
        } catch {
          saved = []
        }
        localStorage.setItem(
          "sota_tickets",
          JSON.stringify([
            ...(Array.isArray(saved) ? saved : []),
            {
              code,
              museum: visit.name,
              date,
              time: slot,
              adults: totalTickets,
              children: quantities.child ?? 0,
              total,
              demo: true,
              status: "confirmed",
            },
          ])
        )
        setReceipt({ code, total, demo: true })
      }
      go(3)
    } catch (cause) {
      if (cause instanceof ApiClientError && cause.status === 401) {
        setError("Hãy đăng nhập để xác nhận vé.")
      } else if (cause instanceof ApiClientError && cause.code === "ticket_type_unavailable") {
        setError("Loại vé đã chọn hiện không còn mở bán. Vui lòng tải lại bảng vé.")
      } else if (cause instanceof ApiClientError && cause.code === "invalid_visit_date") {
        setError("Ngày tham quan không còn hợp lệ. Vui lòng chọn ngày khác.")
      } else {
        setError("Chưa thể xác nhận vé. Vui lòng thử lại.")
      }
    } finally {
      setSubmitting(false)
      bookingLock.current = false
    }
  }

  function handleCopyCode() {
    if (!receipt?.code) return
    navigator.clipboard
      ?.writeText(receipt.code)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => {
        // Ignore clipboard permission denials
      })
  }

  function handleDownloadIcs() {
    if (!visit || !date || !slot || !receipt) return
    const ics = buildVisitIcsContent({
      museumName: visit.name,
      address: visit.address,
      date,
      slot,
      code: receipt.code,
    })
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `sota-pass-${receipt.code}.ics`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  function handleReset() {
    setSelection("")
    setDate("")
    setSlot(null)
    setQuantities({})
    setReceipt(undefined)
    setConfirmedMuseum(undefined)
    setError("")
    setCopied(false)
    go(0)
  }

  const stepTitles = [
    "Chọn bảo tàng điểm đến",
    "Chọn ngày và khung giờ",
    "Chọn loại vé & số lượng",
    receipt?.demo ? "Vé thử nghiệm đã sẵn sàng" : "Xác nhận phát hành vé",
  ]

  const passPrimaryAction =
    step === 0
      ? {
          label: "Chọn ngày và giờ",
          disabled: !isSelectionValid(options, selection) || loadingMuseums,
          onClick: () => go(1),
        }
      : step === 1
        ? {
            label: "Chọn loại vé",
            disabled: !date || date < today || !slot || tiers.length === 0,
            onClick: continueFromSchedule,
          }
        : step === 2
          ? {
              label: submitting ? "Đang cấp vé…" : "Hoàn tất đặt vé",
              disabled: !totalTickets || submitting,
              onClick: confirm,
            }
          : undefined

  return (
    <div className="sota-bk-root gallery-page">
      <Suspense><BookingLinkSelection onMuseum={chooseMuseum} /></Suspense>
      <header className="sota-bk-hero">
        <div className="sota-bk-wrap">
          <div className="sota-bk-hero-grid gallery-enter" data-enter>
            <div>
              <h1 className="sota-bk-title">Đặt vé <em>tham quan</em></h1>
              <p className="sota-bk-lead">Chọn bảo tàng, ngày và khung giờ để nhận vé điện tử.</p>
            </div>
            <div className="sota-bk-hero-window" aria-hidden="true">
              <Image key={visit?.image} src={visit?.image ?? "/museum-elephant.webp"} alt="" fill
                sizes="(min-width: 768px) 34vw, 90vw" />
            </div>
          </div>
        </div>
      </header>

      <div className="sota-bk-rail" role="navigation" aria-label="Tiến độ đặt vé">
        <div className="sota-bk-wrap col-span-full grid grid-cols-4 px-0 sm:px-6 lg:px-16">
          {STEPS.map((label, index) => {
            const active = step === index
            const done = index < step
            const clickable = index < step && step < 3 && !submitting
            return (
              <button
                key={label}
                type="button"
                disabled={!clickable}
                data-active={active}
                data-done={done}
                data-clickable={clickable}
                aria-current={active ? "step" : undefined}
                onClick={() => clickable && go(index)}
                className="sota-bk-rail-item"
              >
                <span className="sota-bk-rail-num">
                  {done ? <Check aria-label="Hoàn thành" className="size-3.5" /> : `0${index + 1}`}
                </span>
                <span className="sota-bk-rail-label">{label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="sota-bk-wrap">
        <div className="sota-bk-workspace">
          <section className="sota-bk-main-col" aria-labelledby="booking-step">
            <div className="sota-bk-section-head">
              <h2
                ref={heading}
                tabIndex={-1}
                id="booking-step"
                className="sota-bk-section-title scroll-mt-32"
              >
                {stepTitles[step]}
              </h2>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
              >
                {step === 0 && (
                  <MuseumStep
                    options={options}
                    loading={loadingMuseums}
                    selection={selection}
                    onSelect={chooseMuseum}
                    onNext={() => go(1)}
                  />
                )}

                {step === 1 && (
                  <ScheduleStep
                    today={today}
                    date={date}
                    onDateChange={setDate}
                    slot={slot}
                    onSlotChange={setSlot}
                    hasMuseumId={Boolean(museumId)}
                    tiersCount={tiers.length}
                    priceListLoadedForMuseum={priceList?.museumId === museumId}
                    priceListFailed={Boolean(priceList?.failed)}
                    onBack={() => go(0)}
                    onNext={continueFromSchedule}
                  />
                )}

                {step === 2 && (
                  <TierStep
                    tiers={tiers}
                    quantities={quantities}
                    hasMuseumId={Boolean(museumId)}
                    submitting={submitting}
                    totalTickets={totalTickets}
                    error={error}
                    formatTicketPrice={formatTicketPrice}
                    onChangeQuantity={(id, nextQty) =>
                      setQuantities({ ...quantities, [id]: nextQty })
                    }
                    onBack={() => go(1)}
                    onConfirm={confirm}
                  />
                )}

                {step === 3 && receipt && <ConfirmStep receipt={receipt} onReset={handleReset} />}
              </motion.div>
            </AnimatePresence>
          </section>

          <TicketPassPreview
            museum={step === 3 ? (confirmedMuseum ?? visit) : visit}
            formattedDate={formatVisitDate(date)}
            slot={slot}
            tierLines={tierLines}
            totalTickets={totalTickets}
            totalFormatted={formatTicketPrice(receipt?.total ?? total, Boolean(museumId))}
            receipt={receipt}
            step={step}
            copied={copied}
            onCopyCode={handleCopyCode}
            onPrint={() => window.print()}
            onDownloadIcs={receipt ? handleDownloadIcs : undefined}
            primaryAction={passPrimaryAction}
          />
        </div>
      </div>
    </div>
  )
}
