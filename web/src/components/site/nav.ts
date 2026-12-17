// the site's main sections (header, mobile menu and footer all read this list)
export const NAV: {
  href: string
  label: string
  dropdown?: { href: string; label: string; desc?: string }[]
}[] = [
  {
    href: "/kham-pha",
    label: "Bảo tàng",
    dropdown: [
      {
        href: "/bao-tang/lich-su-tu-nhien",
        label: "Lịch sử Tự nhiên",
        desc: "National Museum of Natural History",
      },
      {
        href: "/bao-tang/hang-khong-vu-tru",
        label: "Hàng không & Vũ trụ",
        desc: "National Air and Space Museum",
      },
      {
        href: "/kham-pha",
        label: "Cẩm nang 6 bảo tàng",
        desc: "Tất cả điểm đến trên đại lộ National Mall",
      },
    ],
  },
  {
    href: "/tham-quan/lich-su-tu-nhien",
    label: "Tham quan",
    dropdown: [
      {
        href: "/tham-quan/lich-su-tu-nhien",
        label: "Lịch sử Tự nhiên",
        desc: "National Museum of Natural History",
      },
      {
        href: "/tham-quan/hang-khong-vu-tru",
        label: "Hàng không & Vũ trụ",
        desc: "Phòng hiện vật hàng không và vũ trụ 3D",
      },
      { href: "/kham-pha", label: "Bản đồ bảo tàng", desc: "Khám phá cụm bảo tàng Smithsonian" },
    ],
  },
  { href: "/dat-ve", label: "Đặt vé" },
  { href: "/cua-hang", label: "Cửa hàng" },
]
