"use client"

import { Menu, Search, X } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { AuthActions } from "./auth-actions"
import { CartIcon } from "./cart-icon"

function SmithsonianSeal({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-label="Smithsonian Institution"
      role="img"
    >
      <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="3.5" />
      <defs>
        <path id="top-arc" d="M 10,50 A 40,40 0 0,1 90,50" />
        <path id="bot-arc" d="M 14,58 A 40,40 0 0,0 86,58" />
      </defs>
      <text
        fontSize="10.5"
        fontFamily="serif"
        letterSpacing="2.8"
        fill="currentColor"
        fontWeight="500"
      >
        <textPath href="#top-arc" startOffset="50%" textAnchor="middle">
          SMITHSONIAN
        </textPath>
      </text>
      <text fontSize="9" fontFamily="serif" letterSpacing="2" fill="currentColor" fontWeight="500">
        <textPath href="#bot-arc" startOffset="50%" textAnchor="middle">
          INSTITUTION
        </textPath>
      </text>
      <circle cx="50" cy="47" r="22" fill="#2a8bbf" />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2
        const r1 = i % 2 === 0 ? 11 : 8
        const r2 = i % 2 === 0 ? 20 : 18
        return (
          <line
            key={i}
            x1={50 + Math.cos(a) * r1}
            y1={47 + Math.sin(a) * r1}
            x2={50 + Math.cos(a) * r2}
            y2={47 + Math.sin(a) * r2}
            stroke="#f5c518"
            strokeWidth={i % 2 === 0 ? 2.8 : 1.6}
            strokeLinecap="round"
          />
        )
      })}
      <circle cx="50" cy="47" r="7.5" fill="#f5c518" />
    </svg>
  )
}

const PRIMARY_NAV = [
  {
    label: "Bảo tàng",
    href: "/kham-pha",
    dropdown: [
      { label: "Lịch sử Tự nhiên", href: "/bao-tang/lich-su-tu-nhien" },
      { label: "Hàng không & Vũ trụ", href: "/bao-tang/hang-khong-vu-tru" },
      { label: "Phòng tranh Chân dung", href: "/tham-quan/phong-tranh-chan-dung" },
    ],
  },
  {
    label: "Tham quan",
    dropdown: [
      { label: "Lịch sử Tự nhiên", href: "/tham-quan/lich-su-tu-nhien" },
      { label: "Hàng không & Vũ trụ", href: "/tham-quan/hang-khong-vu-tru" },
      { label: "Phòng tranh Chân dung", href: "/tham-quan/phong-tranh-chan-dung" },
      { label: "Cẩm nang & Bản đồ", href: "/kham-pha" },
    ],
  },
  { label: "Khám phá", href: "/kham-pha" },
  { label: "Cửa hàng", href: "/cua-hang" },
  { label: "Đặt vé", href: "/dat-ve", accent: true },
]

export function SiteHeader() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  if (pathname?.startsWith("/admin")) return null

  return (
    <>
      <style>{`
        .sh-root {
          position: fixed; top: 0; left: 0; right: 0; z-index: 60;
          background: #000; color: #fff;
          transition: transform 0.3s ease, opacity 0.3s ease;
        }
        .sh-root[data-hidden="true"] {
          transform: translateY(-100%); opacity: 0; pointer-events: none;
        }
        .sh-masthead {
          display: grid; grid-template-columns: 1fr auto 1fr;
          align-items: center; height: 72px;
          padding: 0 2rem; border-bottom: 1px solid #2b2b2b;
          max-width: 1560px; margin: 0 auto;
        }
        .sh-left { display: flex; align-items: center; gap: 0.25rem; }
        .sh-right { display: flex; align-items: center; justify-content: flex-end; gap: 0.75rem; }
        .sh-brand {
          display: flex; align-items: center; justify-content: center; gap: 0.55rem;
          color: #fff; text-decoration: none;
        }
        .sh-brand-word {
          font-family: "Source Serif 4","PT Serif",Georgia,serif;
          font-size: 1.3rem; letter-spacing: 0.18em; font-weight: 700;
          color: #fff; text-transform: uppercase; line-height: 1;
        }
        .sh-utility {
          font-size: 11px; font-weight: 600; letter-spacing: 0.08em;
          text-transform: uppercase; color: #b3b3b3;
          text-decoration: none; white-space: nowrap;
          transition: color 0.2s;
        }
        .sh-utility:hover { color: #fff; }
        .sh-btn-ticket {
          display: inline-flex; align-items: center; justify-content: center;
          height: 26px; padding: 0 12px;
          background: #ff3530; color: #fff;
          font-size: 11px; font-weight: 700;
          letter-spacing: 0.08em; text-transform: uppercase;
          border-radius: 2px; text-decoration: none;
          transition: background 0.2s;
        }
        .sh-btn-ticket:hover { background: #cc2a26; }
        .sh-icon-btn {
          display: inline-flex; align-items: center; justify-content: center;
          width: 36px; height: 36px; border-radius: 50%;
          background: transparent; color: #fff; border: none; cursor: pointer;
          text-decoration: none; transition: background 0.2s; flex-shrink: 0;
        }
        .sh-icon-btn:hover { background: #2b2b2b; }
        .sh-primary-nav {
          display: flex; align-items: center; justify-content: center; gap: 2rem;
          height: 40px; padding: 0 2rem; border-bottom: 1px solid #2b2b2b;
        }
        .sh-primary-nav a {
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.083em; text-transform: uppercase;
          color: #b3b3b3; white-space: nowrap;
          text-decoration: none; transition: color 0.2s;
        }
        .sh-primary-nav a:hover, .sh-primary-nav a.sh-active { color: #fff; }

        /* dropdown */
        .sh-nav-item { position: relative; display: flex; align-items: center; height: 40px; }
        .sh-nav-trigger {
          font-size: 11px; font-weight: 600; letter-spacing: 0.083em; text-transform: uppercase;
          color: #b3b3b3; white-space: nowrap; background: none; border: none; cursor: pointer;
          padding: 0; display: flex; align-items: center; gap: 3px; transition: color 0.2s;
        }
        .sh-nav-trigger:hover, .sh-nav-item:hover .sh-nav-trigger { color: #fff; }
        .sh-nav-trigger svg { width: 10px; height: 10px; }
        .sh-nav-dropdown {
          display: none; position: absolute; top: 100%; left: 50%;
          transform: translateX(-50%);
          background: #111; min-width: 200px;
          border: 1px solid #2b2b2b; border-top: none;
          padding: 0.4rem 0; z-index: 70;
        }
        .sh-nav-item:hover .sh-nav-dropdown { display: block; }
        .sh-nav-dropdown a {
          display: block; padding: 0.6rem 1.2rem;
          font-size: 11px; font-weight: 600; letter-spacing: 0.083em; text-transform: uppercase;
          color: #b3b3b3; white-space: nowrap; text-decoration: none; transition: color 0.15s, background 0.15s;
        }
        .sh-nav-dropdown a:hover { color: #fff; background: #1a1a1a; }
        .sh-nav-accent {
          font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;
          color: #ff3530 !important; white-space: nowrap; text-decoration: none; transition: color 0.2s;
        }
        .sh-nav-accent:hover { color: #ff6b68 !important; }
        .sh-mobile-drawer {
          position: fixed; top: 72px; left: 0; right: 0; bottom: 0;
          background: #000; overflow-y: auto;
          border-top: 1px solid #2b2b2b; z-index: 59;
          padding: 0 1.5rem 2rem;
        }
        .sh-mobile-drawer a {
          display: block; padding: 0.9rem 0;
          border-bottom: 1px solid #1a1a1a;
          font-size: 0.8rem; font-weight: 600;
          letter-spacing: 0.08em; text-transform: uppercase;
          color: #b3b3b3; text-decoration: none;
        }
        .sh-mobile-drawer a:hover { color: #fff; }
        @media (min-width: 1024px) {
          .sh-mobile-btn { display: none; }
        }
        @media (max-width: 1023px) {
          .sh-primary-nav { display: none; }
          .sh-desktop-utility { display: none; }
        }
      `}</style>

      <header className="sh-root">
        {/* Masthead row */}
        <div className="sh-masthead">
          <div className="sh-left">
            <button
              type="button"
              className="sh-icon-btn sh-mobile-btn"
              aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

          <Link href="/" className="sh-brand" aria-label="Sota — Trang chủ">
            <SmithsonianSeal size={32} />
            <span className="sh-brand-word">Sota</span>
          </Link>

          <div className="sh-right">
            <span className="sh-desktop-utility">
              <AuthActions />
            </span>
            <Link href="/dat-ve" className="sh-btn-ticket">
              Đặt vé
            </Link>
            <Link href="/kham-pha" className="sh-icon-btn" aria-label="Khám phá bảo tàng">
              <Search size={16} />
            </Link>
            <CartIcon />
          </div>
        </div>

        {/* Primary nav row (desktop only) */}
        <nav className="sh-primary-nav" aria-label="Điều hướng chính">
          {PRIMARY_NAV.map((n) => {
            if (n.dropdown) {
              const active = n.dropdown.some(
                (s) => pathname === s.href || pathname.startsWith(`${s.href}/`)
              )
              return (
                <div key={n.label} className="sh-nav-item">
                  {n.href ? (
                    <Link href={n.href} className={`sh-nav-trigger${active ? " sh-active" : ""}`}>
                      {n.label}
                      <svg viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M1 1l4 4 4-4" />
                      </svg>
                    </Link>
                  ) : (
                    <button type="button" className={`sh-nav-trigger${active ? " sh-active" : ""}`}>
                      {n.label}
                      <svg viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M1 1l4 4 4-4" />
                      </svg>
                    </button>
                  )}
                  <div className="sh-nav-dropdown">
                    {n.dropdown.map((s) => (
                      <Link key={`${n.label}-${s.href}`} href={s.href}>
                        {s.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )
            }
            const active = pathname === n.href || pathname.startsWith(`${n.href}/`)
            return (
              <Link
                key={n.label}
                href={n.href!}
                className={n.accent ? "sh-nav-accent" : active ? "sh-active" : ""}
              >
                {n.label}
              </Link>
            )
          })}
        </nav>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div
            className="sh-mobile-drawer"
            onClick={(e) => {
              if ((e.target as HTMLElement).tagName === "A") setMobileOpen(false)
            }}
          >
            {PRIMARY_NAV.flatMap((n) =>
              n.dropdown
                ? [
                    <span
                      key={n.label}
                      style={{
                        display: "block",
                        padding: "0.9rem 0 0.3rem",
                        fontSize: "0.65rem",
                        letterSpacing: "0.15em",
                        color: "#555",
                        textTransform: "uppercase",
                      }}
                    >
                      {n.label}
                    </span>,
                    ...n.dropdown.map((s) => (
                      <Link
                        key={`${n.label}-${s.href}`}
                        href={s.href}
                        style={{ paddingLeft: "0.75rem" }}
                      >
                        {s.label}
                      </Link>
                    )),
                  ]
                : [
                    <Link key={`${n.label}-${n.href}`} href={n.href!}>
                      {n.label}
                    </Link>,
                  ]
            )}
            <Link href="/dat-ve" style={{ color: "#ff3530" }}>
              Đặt vé ngay
            </Link>
          </div>
        )}
      </header>
    </>
  )
}
