import { MuseumVisitPage } from "@/components/museum/museum-visit-page"
import { museumVisits } from "@/lib/museum-visit"
import "../../museum-editorial.css"

export const metadata = {
  title: "Bảo tàng Hàng không và Vũ trụ",
  description:
    "Giờ mở cửa, vé theo khung giờ và các triển lãm tại Bảo tàng Hàng không và Vũ trụ Smithsonian.",
}

const stories = [
  {
    id: "wright",
    title: "Anh em Wright và kỷ nguyên hàng không",
    description:
      "Chiếc Wright Flyer nguyên bản là trung tâm của câu chuyện về chuyến bay có động cơ năm 1903.",
    image: "/air-space/first-flight.webp",
    alt: "Bức ảnh lịch sử chụp chiếc Wright Flyer rời mặt đất",
    href: "https://airandspace.si.edu/exhibitions/wright-brothers",
  },
  {
    id: "apollo-11",
    title: "Đích đến Mặt Trăng",
    description:
      "Từ cuộc đua vũ trụ đến cuộc đổ bộ Apollo 11, triển lãm kể câu chuyện về những người và công nghệ đưa con người tới Mặt Trăng.",
    image: "/air-space/eagle-return.webp",
    alt: "Mô-đun Eagle bay phía trên bề mặt Mặt Trăng",
    href: "https://airandspace.si.edu/exhibitions/destination-moon",
  },
]

export default function Page() {
  return (
    <MuseumVisitPage
      museum={museumVisits[1]}
      stories={stories}
      film={{
        src: "/air-space/apollo-launch.mp4",
        poster: "/museum-photos/apollo-poster.webp",
        title: "Tên lửa Saturn V bên tháp phóng",
      }}
    />
  )
}
