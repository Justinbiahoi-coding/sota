import { MuseumVisitPage } from "@/components/museum/museum-visit-page"
import { museumVisits } from "@/lib/museum-visit"
import "../../museum-editorial.css"

export const metadata = {
  title: "Bảo tàng Lịch sử Tự nhiên",
  description:
    "Thông tin tham quan Bảo tàng Lịch sử Tự nhiên Smithsonian và các triển lãm tiêu biểu.",
}

const stories = [
  {
    id: "deep-time",
    title: "Deep Time · Lịch sử sự sống",
    description:
      "Tại sảnh hóa thạch David H. Koch, theo dấu sự sống qua các hệ sinh thái đã biến mất và quan sát những mẫu vật từ khủng long đến voi ma mút.",
    image: "/nhm/01.webp",
    alt: "Bộ xương hóa thạch của khủng long",
    href: "https://naturalhistory.si.edu/exhibits/david-h-koch-hall-fossils-deep-time",
  },
]

export default function Page() {
  return (
    <MuseumVisitPage
      museum={museumVisits[0]}
      stories={stories}
      film={{
        src: "/museum-photos/deep-time-cut.mp4",
        poster: "/museum-photos/deep-time-poster.webp",
        title: "Chuyển động của bộ xương khủng long",
      }}
    />
  )
}
