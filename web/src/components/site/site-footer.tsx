"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ACCOUNT_LINK, CART_LINK, NAV, VISIT_LINK } from "./nav"

const VISIT = [
  NAV[0],
  { href: "/tham-quan", label: "Sảnh 3D" },
  NAV[2],
  VISIT_LINK,
  { href: "/bao-tang/lich-su-tu-nhien", label: "Lịch sử Tự nhiên" },
  { href: "/bao-tang/hang-khong-vu-tru", label: "Hàng không và Vũ trụ" },
  { href: "/bao-tang/lich-su-hoa-ky", label: "Lịch sử Hoa Kỳ" },
  { href: "/bao-tang/phong-tranh-chan-dung", label: "Phòng tranh Chân dung" },
  { href: "/bao-tang/hirshhorn", label: "Bảo tàng Hirshhorn" },
  { href: "/bao-tang/nghe-thuat-chau-a", label: "Nghệ thuật châu Á" },
]

const SHOP = [NAV[1], CART_LINK, ACCOUNT_LINK]

export function SiteFooter() {
  const pathname = usePathname()
  if (pathname.startsWith("/admin")) return null

  return (
    <footer className="sota-footer">
      <div className="gallery-wrap sota-footer-grid">
        <div>
          <Link href="/" className="sota-wordmark" aria-label="Sota — Trang chủ">
            Sota<span aria-hidden="true">.</span>
          </Link>
          <p className="mt-4 max-w-72 leading-relaxed">
            Cẩm nang tiếng Việt về sáu bảo tàng Smithsonian tại Washington, D.C.
          </p>
        </div>
        <FooterCol title="Tham quan" links={VISIT} />
        <FooterCol title="Cửa hàng và tài khoản" links={SHOP} />
      </div>
      <div className="gallery-wrap">
        <div className="sota-footer-note">
          <p>
            Dữ liệu hiện vật từ <a href="https://www.si.edu/openaccess">Smithsonian Open Access</a>.{" "}
            <a href="/museum-photos/credits.txt">Nguồn ảnh bảo tàng</a>.
          </p>
          <p>Đồ án Nhập môn Công nghệ phần mềm · HCMUS 2026</p>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({
  title,
  links,
}: { title: string; links: readonly { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <p className="font-semibold text-white">{title}</p>
      <ul className="mt-3">
        {links.map(({ label, href }) => (
          <li key={href}>
            <Link href={href}>{label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
