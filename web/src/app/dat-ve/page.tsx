"use client"

import {
  type BookingTier,
  ConfirmStep,
  MuseumStep,
  ScheduleStep,
  TierStep,
} from "@/components/booking/booking-steps"
import { type PassReceipt, TicketPassPreview } from "@/components/booking/ticket-pass-preview"
import { VisitPlanner } from "@/components/booking/visit-planner"
import { useVisitClock } from "@/components/site/use-visit-clock"
import { ApiClientError, api } from "@/lib/api/client"
import type { TimeSlot } from "@/lib/api/types"
import { clearBookingDraft, readBookingDraft, saveBookingDraft } from "@/lib/booking-draft"
import {
  DEFAULT_MUSEUMS,
  MAX_TICKETS_PER_ORDER,
  type PassMuseum,
  buildVisitIcsContent,
  formatTicketPrice,
  formatVisitDate,
  isSelectionValid,
  museumFromApi,
  resolveInitialMuseumSlug,
} from "@/lib/booking-utils"
import { ticketSlotsByMuseum } from "@/lib/mock-data"
import { getWashingtonDate, museumVisits } from "@/lib/museum-visit"
import { randomCode } from "@/lib/utils"
import { getVisitSchedule } from "@/lib/visit-schedule"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Check } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useRef, useState } from "react"
import "@/components/booking/booking-editorial.css"

const STEPS = ["Bảo tàng", "Ngày & giờ", "Loại vé", "Vé điện tử"]
const museumOrder = new Map<string, number>(museumVisits.map(({ slug }, index) => [slug, index]))

function BookingRoute() {
  const params = useSearchParams()
  const museum = resolveInitialMuseumSlug(params.get("museum"))
  if (params.get("mode") === "demo") {
    const resume = params.get("resume") === "1"
    return <BookingDemo key={`${museum}:${resume}`} initialMuseum={museum} resume={resume} />
  }
  return <VisitPlanner key={museum} initialMuseum={museum} />
}

export default function DatVePage() {
  return (
    <Suspense
      fallback={
        <div className="sota-bk-root">
          <p className="sota-bk-wrap py-12" role="status">
            Đang mở lịch tham quan…
          </p>
        </div>
      }
    >
      <BookingRoute />
    </Suspense>
  )
}

function BookingDemo({ initialMuseum, resume }: { initialMuseum: string; resume: boolean }) {
  const reduceMotion = useReducedMotion()
  const [step, setStep] = useState(0)
  const [options, setOptions] = useState<PassMuseum[]>(DEFAULT_MUSEUMS)
  const [loadingMuseums, setLoadingMuseums] = useState(true)
  const [selection, setSelection] = useState(initialMuseum)
  const [date, setDate] = useState("")
  const now = useVisitClock()
  const today = now ? getWashingtonDate(now) : ""
  const [slot, setSlot] = useState<TimeSlot | null>(null)
  const [priceList, setPriceList] = useState<{
    museumId: string
    tiers: BookingTier[]
    failed?: boolean
  }>()
  const [priceRequest, setPriceRequest] = useState(0)
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [receipt, setReceipt] = useState<PassReceipt>()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [resumeNotice, setResumeNotice] = useState("")

  const [confirmedMuseum, setConfirmedMuseum] = useState<PassMuseum>()
  const bookingLock = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)

  const visit = options.find((museum) => museum.slug === selection)
  const museumId = visit?.id
  const museumPolicy = museumVisits.find(({ slug }) => slug === selection)
  const schedule = now ? getVisitSchedule(museumPolicy, date, now) : undefined
  const availableSlots = schedule?.slots ?? []
  const validSlot = slot && availableSlots.includes(slot) ? slot : null

  useEffect(() => {
    if (!resume) return
    queueMicrotask(() => {
      // the resume flag is single-use: a refresh later must not report a "lost" session
      const url = new URL(window.location.href)
      url.searchParams.delete("resume")
      window.history.replaceState(window.history.state, "", url)
      const draft = readBookingDraft()
      if (!draft) {
        setResumeNotice(
          "Phiên đặt vé thử đã hết hạn hoặc không thể khôi phục. Bạn có thể bắt đầu lại."
        )
        return
      }
      setSelection(draft.museum)
      setDate(draft.date)
      setSlot(draft.slot)
      setQuantities(draft.quantities)
      setRestoring(true)
    })
  }, [resume])

  useEffect(() => {
    let active = true
    api.museums
      .list({ limit: 20 })
      .then(({ data }) => {
        if (!active || data.length === 0) return
        const museums = data
          .map(museumFromApi)
          .sort(
            (left, right) =>
              (museumOrder.get(left.slug) ?? museumOrder.size) -
              (museumOrder.get(right.slug) ?? museumOrder.size)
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
  }, [museumId, priceRequest])

  const currentPriceList = priceList?.museumId === museumId ? priceList : undefined
  const canUseLocalTiers =
    !museumId ||
    Boolean(currentPriceList && !currentPriceList.failed && !currentPriceList.tiers.length)
  const usesApi = Boolean(museumId && !canUseLocalTiers)
  const demoPrice = visit ? (ticketSlotsByMuseum(visit.slug)[0]?.price ?? 0) : 0
  const tiers: BookingTier[] = canUseLocalTiers
    ? [
        { id: "adult", name: "Vé người lớn", price: demoPrice },
        { id: "child", name: "Vé trẻ em", price: Math.round(demoPrice / 2) },
      ]
    : (currentPriceList?.tiers ?? [])

  const selectedTiers = tiers.filter(({ id }) => (quantities[id] ?? 0) > 0)
  const total = selectedTiers.reduce(
    (sum, tier) => sum + tier.price * (quantities[tier.id] ?? 0),
    0
  )
  const totalTickets = selectedTiers.reduce((sum, tier) => sum + (quantities[tier.id] ?? 0), 0)

  useEffect(() => {
    if (!restoring || !now || loadingMuseums || (museumId && priceList?.museumId !== museumId))
      return
    queueMicrotask(() => {
      if (!visit) {
        setResumeNotice("Không tìm thấy bảo tàng của bản nháp. Vui lòng chọn lại nơi đến.")
      } else if (validSlot && totalTickets) {
        setStep(2)
        setResumeNotice(
          "Đã khôi phục lựa chọn trước khi đăng nhập. Kiểm tra lại và xác nhận khi sẵn sàng."
        )
        requestAnimationFrame(() => heading.current?.focus())
      } else {
        setStep(1)
        setResumeNotice("Ngày, khung giờ hoặc loại vé trước đó đã thay đổi. Vui lòng kiểm tra lại.")
      }
      setRestoring(false)
    })
  }, [loadingMuseums, museumId, now, priceList, restoring, totalTickets, validSlot, visit])

  const tierLines = selectedTiers.map((tier) => {
    const qty = quantities[tier.id] ?? 0
    return {
      id: tier.id,
      name: tier.name,
      qty,
      priceFormatted: formatTicketPrice(tier.price * qty, usesApi),
    }
  })

  function go(nextStep: number) {
    if (nextStep === 1) {
      if (!isSelectionValid(options, selection)) return
      const currentDay = getWashingtonDate()
      if (!date || date < currentDay) changeDate(currentDay)
    }
    setStep(nextStep)
    setError("")
    setResumeNotice("")
    requestAnimationFrame(() => heading.current?.focus())
  }

  function chooseMuseum(slug: string) {
    if (selection === slug) return
    setSelection(slug)
    setPriceList(undefined)
    setSlot(null)
    setQuantities({})
  }

  function changeDate(nextDate: string) {
    if (nextDate === date) return
    setDate(nextDate)
    setSlot(null)
  }

  function continueFromSchedule() {
    if (
      !validSlot ||
      !getVisitSchedule(museumPolicy, date, new Date()).slots.includes(validSlot) ||
      tiers.length === 0
    )
      return
    if (!totalTickets) setQuantities({ [tiers[0].id]: 1 })
    go(2)
  }

  async function confirm() {
    if (step !== 2 || !visit || !slot || !totalTickets || bookingLock.current) return
    if (!getVisitSchedule(museumPolicy, date, new Date()).slots.includes(slot)) {
      setError("Khung giờ này đã qua hoặc bảo tàng đóng cửa. Vui lòng quay lại để chọn lịch khác.")
      return
    }
    setConfirmedMuseum(visit)
    bookingLock.current = true
    setSubmitting(true)
    setError("")
    try {
      if (museumId && usesApi) {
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
        const code = `BK-${randomCode()}`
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
              version: 2,
              adults: quantities.adult ?? 0,
              children: quantities.child ?? 0,
              total,
              demo: true,
              status: "confirmed",
            },
          ])
        )
        setReceipt({ code, total, demo: true })
      }
      clearBookingDraft()
      go(3)
    } catch (cause) {
      if (cause instanceof ApiClientError && cause.status === 401) {
        saveBookingDraft({
          museum: visit.slug,
          date,
          slot,
          quantities: Object.fromEntries(selectedTiers.map(({ id }) => [id, quantities[id]])),
        })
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
    // revoking in the same task can cancel the download in Firefox and Safari
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function handleReset() {
    clearBookingDraft()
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
    "Vé thử nghiệm đã sẵn sàng",
  ]

  const passPrimaryAction =
    step === 0
      ? {
          label: "Chọn ngày và giờ",
          disabled: !isSelectionValid(options, selection) || loadingMuseums || restoring,
          onClick: () => go(1),
        }
      : step === 1
        ? {
            label: "Chọn loại vé",
            disabled: !validSlot || tiers.length === 0,
            onClick: continueFromSchedule,
          }
        : step === 2
          ? {
              label: submitting ? "Đang cấp vé…" : "Hoàn tất đặt vé",
              disabled: !totalTickets || submitting || !validSlot,
              onClick: confirm,
            }
          : undefined

  return (
    <div className="sota-bk-root gallery-page">
      <header className="sota-bk-hero">
        <div className="sota-bk-wrap">
          <div className="sota-bk-hero-grid gallery-enter" data-enter>
            <div>
              <h1 className="sota-bk-title">
                Đặt vé <em>thử nghiệm</em>
              </h1>
              <p className="sota-bk-lead">
                Khám phá quy trình đặt vé của SOTA. Mã QR chỉ dùng để minh họa.
              </p>
              <Link
                href={`/dat-ve${visit ? `?museum=${encodeURIComponent(visit.slug)}` : ""}`}
                className="mt-2 inline-flex min-h-11 items-center font-semibold text-[#fff4e7] underline underline-offset-4 hover:text-white"
              >
                Xem giờ mở cửa và lối vào
              </Link>
            </div>
            <div className="sota-bk-hero-window" aria-hidden="true">
              <Image
                key={visit?.image}
                src={visit?.image ?? "/museum-elephant.webp"}
                alt=""
                fill
                sizes="(min-width: 768px) 34vw, 90vw"
              />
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
            {resumeNotice && (
              <p
                role="status"
                className="mb-4 border-l-2 border-black bg-[#fafafa] px-4 py-3 text-sm text-stone-700"
              >
                {resumeNotice}
              </p>
            )}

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
                    loading={loadingMuseums || restoring}
                    selection={selection}
                    onSelect={chooseMuseum}
                    onNext={() => go(1)}
                  />
                )}

                {step === 1 && (
                  <ScheduleStep
                    today={today}
                    date={date}
                    onDateChange={changeDate}
                    slot={validSlot}
                    availableSlots={availableSlots}
                    dateIssue={schedule?.issue ?? null}
                    closesOnChristmas={Boolean(museumPolicy)}
                    onSlotChange={setSlot}
                    hasMuseumId={Boolean(museumId)}
                    tiersCount={tiers.length}
                    priceListLoadedForMuseum={priceList?.museumId === museumId}
                    priceListFailed={Boolean(priceList?.museumId === museumId && priceList?.failed)}
                    localTiers={canUseLocalTiers}
                    onRetry={() => {
                      setPriceList(undefined)
                      setPriceRequest((value) => value + 1)
                    }}
                    onBack={() => go(0)}
                    onNext={continueFromSchedule}
                  />
                )}

                {step === 2 && (
                  <TierStep
                    tiers={tiers}
                    quantities={quantities}
                    hasMuseumId={usesApi}
                    submitting={submitting}
                    totalTickets={totalTickets}
                    error={error}
                    scheduleValid={Boolean(validSlot)}
                    formatTicketPrice={formatTicketPrice}
                    onChangeQuantity={(id, nextQty) => {
                      const others = totalTickets - (quantities[id] ?? 0)
                      setQuantities({
                        ...quantities,
                        [id]: Math.max(0, Math.min(nextQty, MAX_TICKETS_PER_ORDER - others)),
                      })
                    }}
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
            slot={receipt ? slot : validSlot}
            tierLines={tierLines}
            totalTickets={totalTickets}
            totalFormatted={formatTicketPrice(receipt?.total ?? total, usesApi)}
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
