"use client"

import { Menu, UserRound, X } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { CartIcon } from "./cart-icon"
import { ACCOUNT_LINK, CART_LINK, NAV, VISIT_LINK, isNavCurrent } from "./nav"

/** The shop takes a moment to answer: start asking while the visitor is still reaching for its link. */
function warmShop() {
  void import("@/lib/shop-warmup").then(({ warmShopCatalog }) => warmShopCatalog()).catch(() => {})
}

export function SiteHeader() {
  const pathname = usePathname()
  const [openedOn, setOpenedOn] = useState<string | null>(null)
  const root = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const menuOpen = openedOn === pathname

  useEffect(() => {
    if (!menuOpen) return
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpenedOn(null)
    }
    document.addEventListener("pointerdown", closeOutside)
    return () => document.removeEventListener("pointerdown", closeOutside)
  }, [menuOpen])

  if (pathname.startsWith("/admin")) return null

  const closeMenu = () => setOpenedOn(null)
  const current = (href: string) => (isNavCurrent(pathname, href) ? "page" : undefined)

  return (
    <header
      ref={root}
      className="sota-header"
      onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          closeMenu()
          menuButton.current?.focus()
        }
      }}
    >
      <div className="wrap gallery-wrap sota-header-bar">
        <Link href="/" className="sota-wordmark" aria-label="Sota — Trang chủ" onClick={closeMenu}>
          Sota<span aria-hidden="true">.</span>
        </Link>
        <button
          ref={menuButton}
          type="button"
          className="sota-menu-toggle"
          aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
          aria-controls="site-navigation"
          aria-expanded={menuOpen}
          onClick={() => setOpenedOn(menuOpen ? null : pathname)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav
          className="sota-nav"
          id="site-navigation"
          data-open={menuOpen}
          aria-label="Điều hướng chính"
        >
          {NAV.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="sota-nav-link"
              aria-current={current(href)}
              onClick={closeMenu}
              onPointerEnter={href === "/cua-hang" ? warmShop : undefined}
              onFocus={href === "/cua-hang" ? warmShop : undefined}
            >
              {label}
            </Link>
          ))}
          <CartIcon current={Boolean(current(CART_LINK.href))} onNavigate={closeMenu} />
          <Link
            href={ACCOUNT_LINK.href}
            className="sota-nav-link"
            aria-current={current(ACCOUNT_LINK.href)}
            onClick={closeMenu}
          >
            <UserRound size={17} aria-hidden="true" />
            {ACCOUNT_LINK.label}
          </Link>
        </nav>
        <Link
          href={VISIT_LINK.href}
          className="gallery-action sota-ticket-link"
          aria-current={current(VISIT_LINK.href)}
          onClick={closeMenu}
        >
          {VISIT_LINK.label}
        </Link>
      </div>
    </header>
  )
}
