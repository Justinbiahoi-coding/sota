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
    title: "Điêu khắc công cộng & không gian mở",
    description:
      "Bộ sưu tập ngoài trời với các tác phẩm đồng và thép cỡ lớn của Auguste Rodin, Alexander Calder và Yayoi Kusama.",
    image: "/gallery/229+by+Guido+Mauas.webp",
    alt: "Không gian triển lãm nghệ thuật thị giác đương đại",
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
