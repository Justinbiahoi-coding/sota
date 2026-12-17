export const NAV = [
  { href: "/kham-pha", label: "Khám phá" },
  { href: "/cua-hang", label: "Cửa hàng" },
] as const

export const VISIT_LINK = { href: "/dat-ve", label: "Đặt vé" } as const
export const ACCOUNT_LINK = { href: "/tai-khoan", label: "Tài khoản" } as const
export const CART_LINK = { href: "/gio-hang", label: "Giỏ hàng" } as const

export function isNavCurrent(pathname: string, href: string) {
  if (href === "/kham-pha") {
    return (
      pathname === href || pathname.startsWith("/bao-tang/") || pathname.startsWith("/tham-quan/")
    )
  }
  return pathname === href || pathname.startsWith(href + "/")
}
