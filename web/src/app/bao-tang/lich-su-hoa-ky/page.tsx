import { MuseumVisitPage } from "@/components/museum/museum-visit-page"
import { museumVisits } from "@/lib/museum-visit"
import "../../museum-editorial.css"

export const metadata = {
  title: "Bảo tàng Lịch sử Hoa Kỳ",
  description:
    "Thông tin tham quan, giờ mở cửa và các triển lãm tiêu biểu tại Bảo tàng Lịch sử Hoa Kỳ Smithsonian.",
}

const stories = [
  {
    id: "star-spangled-banner",
    title: "Lá cờ The Star-Spangled Banner",
    description:
      "Hiện vật biểu tượng năm 1814 truyền cảm hứng cho quốc ca Hoa Kỳ, được bảo quản trong phòng tối kiểm soát độ ẩm nghiêm ngặt.",
    image: "/museum-photos/american-history.webp",
    alt: "Bảo tàng Lịch sử Hoa Kỳ trên đại lộ National Mall",
    href: "https://americanhistory.si.edu/exhibitions/star-spangled-banner",
  },
  {
    id: "entertainment-nation",
    title: "Văn hóa đại chúng & đổi mới sáng tạo",
    description:
      "Từ sân khấu Broadway, điện ảnh kinh điển đến những bước ngoặt khoa học đời sống Hoa Kỳ suốt hơn hai thế kỷ.",
    image: "/gallery/EndOfGallery.webp",
    alt: "Không gian trưng bày triển lãm văn hóa và nghệ thuật",
    href: "https://americanhistory.si.edu/exhibitions/entertainment-nation",
  },
]

export default function Page() {
  return (
    <MuseumVisitPage
      museum={museumVisits[2]}
      heroPhoto={{
        src: "/museum-photos/american-history.webp",
        alt: "Toàn cảnh Bảo tàng Lịch sử Hoa Kỳ trên National Mall",
        caption: "National Museum of American History · Washington, D.C.",
      }}
      stories={stories}
    />
  )
}
