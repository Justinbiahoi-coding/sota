"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, ChevronDown, Search } from "lucide-react"
import { NAV } from "./nav"
import { CartIcon } from "./cart-icon"
import { AuthActions } from "./auth-actions"

function SmithsonianSeal({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-label="Smithsonian Institution" role="img">
      <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="3.5" />
      <defs>
        <path id="top-arc" d="M 10,50 A 40,40 0 0,1 90,50" />
        <path id="bot-arc" d="M 14,58 A 40,40 0 0,0 86,58" />
      </defs>
      <text fontSize="10.5" fontFamily="serif" letterSpacing="2.8" fill="currentColor" fontWeight="500">
        <textPath href="#top-arc" startOffset="50%" textAnchor="middle">SMITHSONIAN</textPath>
      </text>
      <text fontSize="9" fontFamily="serif" letterSpacing="2" fill="currentColor" fontWeight="500">
        <textPath href="#bot-arc" startOffset="50%" textAnchor="middle">INSTITUTION</textPath>
      </text>
      <circle cx="50" cy="47" r="22" fill="#2a8bbf" />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2
        const r1 = i % 2 === 0 ? 11 : 8
        const r2 = i % 2 === 0 ? 20 : 18
        return (
          <line key={i}
            x1={50 + Math.cos(a) * r1} y1={47 + Math.sin(a) * r1}
            x2={50 + Math.cos(a) * r2} y2={47 + Math.sin(a) * r2}
            stroke="#f5c518" strokeWidth={i % 2 === 0 ? 2.8 : 1.6} strokeLinecap="round"
          />
        )
      })}
      <circle cx="50" cy="47" r="7.5" fill="#f5c518" />
    </svg>
  )
}

function NavDropdown({ navIndex }: { navIndex: number }) {
  const [open, setOpen] = useState(false)
  const path = usePathname()
  const item = NAV[navIndex]

  return (
    <div
      className="relative"
      role="navigation"
      aria-label={item.label}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={(event) => {
        if (!event.currentTarget.contains(document.activeElement)) setOpen(false)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.currentTarget.querySelector("button")?.focus()
          setOpen(false)
        }
      }}
    >
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-11 items-center gap-1 text-sm text-stone-300 hover:text-white transition-colors whitespace-nowrap">
        {item.label}
        <ChevronDown className={`size-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 pt-3">
          <div className="rounded-xl border border-white/10 bg-[#08162b]/95 p-2 shadow-2xl backdrop-blur-xl">
            {item.dropdown?.map((sub) => {
              const active = path === sub.href || path.startsWith(sub.href + "/")
              return (
                <Link
                  key={sub.href}
                  href={sub.href}
                  aria-current={path === sub.href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex flex-col gap-0.5 rounded-lg px-3 py-2.5 transition-colors duration-150 ${
                    active ? "bg-[#d4af37]/15 text-[#d4af37]" : "text-stone-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-xs font-medium">
                    {active && <span className="size-1.5 rounded-full bg-[#d4af37] shadow-[0_0_6px_#d4af37]" />}
                    {sub.label}
                  </span>
                  {sub.desc && <span className="text-[0.68rem] text-stone-400">{sub.desc}</span>}
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

const RIGHT_NAV = NAV.slice(2) // Đặt vé, Cửa hàng

export function SiteHeader() {
  const pathname = usePathname()
  const mobileMenu = useRef<HTMLDetailsElement>(null)
  if (pathname?.startsWith("/admin")) return null

  const isSearchActive = pathname === "/tim-kiem"

  function closeMenu() {
    if (mobileMenu.current) mobileMenu.current.open = false
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-[60] text-[#f8f6f0] bg-[#08162b]/95 backdrop-blur-md border-b border-[#d4af37]/20">
      <div className="relative mx-auto grid h-[72px] max-w-[1560px] grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-6 xl:px-8">

        {/* Left nav: Bảo tàng ▾  Tham quan ▾ */}
        <nav className="hidden lg:flex items-center justify-end gap-7 pr-7" aria-label="Chính">
          <NavDropdown navIndex={0} />
          <NavDropdown navIndex={1} />
        </nav>

        {/* Seal */}
        <Link href="/" className="col-start-2 row-start-1 text-stone-300 hover:text-white transition-colors" aria-label="Sota — Trang chủ">
          <SmithsonianSeal size={38} />
        </Link>

        {/* Right nav + utilities */}
        <div className="hidden lg:flex items-center gap-5 pl-7 xl:gap-8">
          {RIGHT_NAV.map(n => (
            <Link key={n.href + n.label} href={n.href}
              aria-current={pathname === n.href ? "page" : undefined}
              className={pathname === n.href || pathname.startsWith(n.href + "/")
                ? "whitespace-nowrap border-b border-[#d4af37] py-1 text-sm text-[#f2d790]"
                : "whitespace-nowrap text-sm text-stone-300 transition-colors hover:text-white"}>
              {n.label}
            </Link>
          ))}
          <div className="flex items-center gap-2.5 ml-auto">
            <Link
              href="/tim-kiem"
              aria-label="Tìm kiếm trong kho lưu trữ"
              title="Tìm kiếm trong kho lưu trữ"
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-all duration-300 whitespace-nowrap ${
                isSearchActive
                  ? "border-[#d4af37] bg-[#d4af37]/20 text-[#fbe396]"
                  : "border-white/15 bg-white/5 text-stone-200 hover:border-[#d4af37]/60 hover:bg-white/10 hover:text-[#fbe396]"
              }`}
            >
              <Search className="size-3.5 text-[#d4af37]" />
              <span className="hidden lg:inline">Tìm kiếm</span>
            </Link>
            <CartIcon />
            <AuthActions />
          </div>
        </div>

        {/* Mobile menu */}
        <div className="col-start-1 row-start-1 lg:hidden"><CartIcon /></div>
        <details ref={mobileMenu} className="group relative col-start-3 row-start-1 justify-self-end lg:hidden"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              closeMenu()
              event.currentTarget.querySelector("summary")?.focus()
            }
          }}
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) closeMenu()
          }}
        >
          <summary
            className="list-none cursor-pointer inline-flex size-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-stone-200 hover:text-white [&::-webkit-details-marker]:hidden"
            aria-label="Mở menu"
          >
            <Menu className="size-5" />
          </summary>
          <div className="absolute right-0 top-12 w-[min(20rem,calc(100vw-2rem))] max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-md border border-[#d4af37]/25 bg-[#08162b] p-5 shadow-2xl">
            <nav className="flex flex-col gap-3">
              <Link href="/tim-kiem"
                className="flex items-center gap-2 rounded-lg border border-[#d4af37]/30 bg-white/5 px-3 py-2 text-xs font-medium text-[#fbe396] hover:bg-[#d4af37]/15">
                <Search className="size-3.5" /> Tìm kiếm trong kho lưu trữ
              </Link>
              {NAV.flatMap(n =>
                n.dropdown
                  ? [
                      <span key={n.label} className="text-[0.65rem] uppercase tracking-widest text-stone-500 mt-2">{n.label}</span>,
                      ...n.dropdown.map(sub => (
                        <Link key={sub.href} href={sub.href}
                          className="text-sm text-stone-300 hover:text-white transition-colors pl-3 border-l border-white/10">
                          {sub.label}
                        </Link>
                      )),
                    ]
                  : [
                      <Link key={n.href + n.label} href={n.href}
                        className="text-sm text-stone-200 hover:text-white transition-colors">
                        {n.label}
                      </Link>,
                    ]
              )}
              <Link href="/tai-khoan"
                className="text-sm text-stone-200 hover:text-white transition-colors pt-2 border-t border-white/10">
                Hồ sơ cá nhân
              </Link>
              <Link href="/dang-nhap"
                className="text-sm text-stone-200 hover:text-white transition-colors">
                Đăng nhập / Đăng ký
              </Link>
            </nav>
            <div className="mt-4 border-t border-white/10 pt-4">
              <Link href="/dat-ve"
                className="flex items-center justify-center rounded-full bg-[#d4af37] py-2 text-xs font-semibold uppercase tracking-wider text-[#08162b] shadow-md hover:bg-[#e0be47]">
                Đặt vé ngay
              </Link>
            </div>
          </div>
        </details>
      </div>
    </header>
  )
}
