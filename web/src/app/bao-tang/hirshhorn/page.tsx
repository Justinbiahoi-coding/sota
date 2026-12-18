import { MuseumVisitPage } from "@/components/museum/museum-visit-page"
import { museumVisits } from "@/lib/museum-visit"
import "../../museum-editorial.css"

export const metadata = {
  title: "Bảo tàng và Vườn điêu khắc Hirshhorn",
  description:
    "Nghệ thuật hiện đại, nghệ thuật sắp đặt đương đại và vườn điêu khắc ngoài trời tại Bảo tàng Hirshhorn Smithsonian.",
}

const stories = [
  {
    id: "cylindrical-modernism",
    title: "Tháp trụ đương đại trên National Mall",
    description:
      "Công trình bê tông hình trụ rỗng ruột của kiến trúc sư Gordon Bunshaft, nơi hội tụ nghệ thuật thị giác quốc tế từ cuối thế kỷ XIX đến nay.",
    image: "/museum-photos/hirshhorn.webp",
    alt: "Kiến trúc hình trụ đặc trưng của Bảo tàng Hirshhorn",
    href: "https://hirshhorn.si.edu/exhibitions/",
  },
  {
    id: "sculpture-garden",
    title: "Vườn điêu khắc mở cửa trở lại",
    description:
      "Sau đợt cải tạo do Hiroshi Sugimoto thiết kế, khu vườn mở lại ngày 31.10.2026 với khoảng 60 tác phẩm ngoài trời và một lối hầm nối sang quảng trường bảo tàng.",
    image: "/museum-photos/highlights/rodin.webp",
    alt: "Nhóm tượng đồng Những người dân thành Calais của Auguste Rodin trong vườn, chụp trước đợt cải tạo",
    href: "https://hirshhorn.si.edu/explore/sculpture-garden/",
  },
]

export default function Page() {
  return (
    <MuseumVisitPage
      museum={museumVisits[4]}
      heroPhoto={{
        src: "/museum-photos/hirshhorn.webp",
        alt: "Mặt đứng bê tông hình trụ của Bảo tàng và Vườn điêu khắc Hirshhorn",
        caption: "Hirshhorn Museum and Sculpture Garden · Washington, D.C.",
      }}
      stories={stories}
    />
  )
}
