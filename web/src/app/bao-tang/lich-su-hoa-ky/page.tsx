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
      "Hiện vật biểu tượng năm 1814 truyền cảm hứng cho quốc ca Hoa Kỳ, nay được giữ trong một phòng tối có kiểm soát nhiệt độ và độ ẩm.",
    image: "/museum-photos/highlights/star-spangled-banner.webp",
    alt: "Lá cờ Star-Spangled Banner treo đứng, ảnh chụp khoảng năm 1964",
    focus: "50% 22%",
    href: "https://americanhistory.si.edu/exhibitions/star-spangled-banner",
  },
  {
    id: "entertainment-nation",
    title: "Sân khấu, màn ảnh và sân vận động",
    description:
      "Triển lãm Entertainment Nation kể lịch sử Hoa Kỳ qua âm nhạc, thể thao, phim ảnh và sân khấu. Đôi giày đỏ trong Phù thủy xứ Oz là ngôi sao của phòng này.",
    image: "/museum-photos/highlights/ruby-slippers.webp",
    alt: "Đôi giày đỏ đính sequin của Dorothy trong tủ kính",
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
