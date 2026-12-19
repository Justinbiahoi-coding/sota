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
    image: "/museum-photos/highlights/peacock-room.webp",
    alt: "Cánh cửa vẽ chim công bằng vàng trong Phòng Chim Công",
    focus: "50% 38%",
    href: "https://asia.si.edu/explore-art-culture/collections/peacock-room/",
  },
  {
    id: "east-asian-prints",
    title: "Hokusai và tranh cuộn Nhật Bản",
    description:
      "Bộ sưu tập của Charles Lang Freer giữ nhiều tranh vẽ tay của Hokusai, trong đó có Thần Sấm năm 1847. Tranh giấy nhạy sáng nên được trưng bày luân phiên.",
    image: "/museum-photos/highlights/thunder-god.webp",
    alt: "Tranh cuộn Thần Sấm của Katsushika Hokusai",
    focus: "50% 44%",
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
