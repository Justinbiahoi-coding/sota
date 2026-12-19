"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { NAV } from "./nav"

const HELP = [
  { href: "/dat-ve", label: "Đặt vé tham quan" },
  { href: "/tai-khoan", label: "Vé và đơn hàng của tôi" },
  { href: "/kham-pha", label: "Bản đồ cụm bảo tàng National Mall" },
]

export function SiteFooter() {
  const pathname = usePathname()
  if (pathname?.startsWith("/admin")) return null

  return (
    <footer className="mt-auto border-t border-[#262626] bg-[#0a0a0a] text-white">
      <div className="mx-auto grid max-w-[1560px] gap-12 px-6 py-14 md:grid-cols-12 md:px-12">
        <div className="md:col-span-5">
          <div className="flex items-baseline gap-2.5">
            <span className="font-heading text-5xl font-medium italic tracking-tight text-white">
              Sota
            </span>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#eb0400]">
              Smithsonian
            </span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-neutral-400">
            Một lối vào chung cho cả cụm bảo tàng Smithsonian: chiêm ngưỡng hiện vật, đặt vé, dạo
            phòng trưng bày 3D và mua quà lưu niệm giới hạn.
          </p>
        </div>
        <FooterCol title="Tham quan" links={NAV} />
        <FooterCol title="Hỗ trợ & Hướng dẫn" links={HELP} />
      </div>
      <div className="border-t border-[#1f1f1f] bg-black">
        <div className="mx-auto flex max-w-[1560px] flex-col gap-2 px-6 py-5 text-xs text-neutral-500 md:flex-row md:justify-between md:px-12">
          <p>Dữ liệu hiện vật: Smithsonian Open Access (CC0 Public Domain).</p>
          <p className="text-neutral-400">
            Đồ án Nhập môn Công nghệ phần mềm, HCMUS, 2026 · Nhóm sinh viên thực hiện.
          </p>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div className="md:col-span-3 md:col-start-auto">
      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-400">
        {title}
      </p>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="text-neutral-300 transition-colors hover:text-[#eb0400] hover:underline underline-offset-4"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
