import { MuseumVisitPage } from "@/components/museum/museum-visit-page"
import { museumVisits } from "@/lib/museum-visit"
import "../../museum-editorial.css"

export const metadata = {
  title: "Phòng tranh Chân dung Quốc gia",
  description:
    "Khám phá bộ sưu tập chân dung tổng thống, nghệ sĩ và các nhân vật định hình lịch sử tại National Portrait Gallery.",
}

const stories = [
  {
    id: "americas-presidents",
    title: "Chân dung các Tổng thống Hoa Kỳ",
    description:
      "Bộ sưu tập chân dung chính thức duy nhất bên ngoài Nhà Trắng, trải dài từ George Washington đến thế kỷ XXI qua sơn dầu và nhiếp ảnh.",
    image: "/museum-photos/portrait.webp",
    alt: "Sân trong Kogod với mái kính gợn sóng tại Phòng tranh Chân dung Quốc gia",
    href: "https://npg.si.edu/exhibition/americas-presidents-0",
  },
  {
    id: "kogod-courtyard",
    title: "Kiến trúc mái kính Kogod Courtyard",
    description:
      "Không gian giao thoa giữa tòa nhà tân cổ điển thế kỷ XIX và vòm thép kính đương đại do Foster + Partners thiết kế.",
    image: "/gallery/marble-black-white.webp",
    alt: "Ánh sáng tự nhiên và đá cẩm thạch trong hành lang phòng tranh",
    href: "https://npg.si.edu/visit/kogod-courtyard",
  },
]

export default function Page() {
  return (
    <MuseumVisitPage
      museum={museumVisits[3]}
      heroPhoto={{
        src: "/museum-photos/portrait.webp",
        alt: "Sân trong Kogod dưới mái kính uốn lượn tại Phòng tranh Chân dung Quốc gia",
        caption: "Robert and Arlene Kogod Courtyard · National Portrait Gallery",
      }}
      stories={stories}
    />
  )
}
