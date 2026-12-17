import { MuseumVisitPage } from "@/components/museum/museum-visit-page"
import { museumVisits } from "@/lib/museum-visit"
import "../../museum-editorial.css"

export const metadata = {
  title: "Bảo tàng Nghệ thuật châu Á",
  description:
    "Bộ sưu tập Freer và Sackler: hội họa thủy mặc, gốm sứ cổ, ngọc bích và điêu khắc Phật giáo tại Smithsonian.",
}

const stories = [
  {
    id: "peacock-room",
    title: "Phòng Chim Công (The Peacock Room)",
    description:
      "Kiệt tác trang trí nội thất thế kỷ XIX của James McNeill Whistler, kết nối mỹ thuật Âu–Mỹ với truyền thống gốm sứ xanh trắng phương Đông.",
    image: "/museum-photos/asian-art.webp",
    alt: "Mặt tiền bằng đá của Phòng trưng bày Freer thuộc Bảo tàng Nghệ thuật châu Á",
    href: "https://asia.si.edu/explore-art-culture/collections/peacock-room/",
  },
  {
    id: "east-asian-prints",
    title: "Mộc bản Ukiyo-e & gốm sứ triều đại",
    description:
      "Hơn 46.000 hiện vật từ Trung Hoa, Nhật Bản, Triều Tiên và Đông Nam Á, lưu giữ kỹ nghệ sơn mài, lụa dệt và khắc gỗ truyền thống.",
    image: "/souvenirs/japanese-fan-print.webp",
    alt: "Bản in tranh phong cảnh truyền thống Nhật Bản",
    href: "https://asia.si.edu/whats-on/exhibitions/",
  },
]

export default function Page() {
  return (
    <MuseumVisitPage
      museum={museumVisits[5]}
      heroPhoto={{
        src: "/museum-photos/asian-art.webp",
        alt: "Mặt tiền kiến trúc Phục Hưng bằng đá của Bảo tàng Nghệ thuật châu Á",
        caption: "Freer Gallery of Art · National Museum of Asian Art",
      }}
      stories={stories}
    />
  )
}
