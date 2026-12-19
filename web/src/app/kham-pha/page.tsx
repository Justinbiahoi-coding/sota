import { airExhibits } from "@/components/museum/air-space/exhibits"
import { HallInvite } from "@/components/museum/hall/hall-invite"
import { MallPlanner } from "@/components/museum/mall-planner"
import { MuseumDirectory } from "@/components/museum/museum-directory"
import { MuseumQuiz } from "@/components/museum/museum-quiz"
import { americanHistory } from "@/components/museum/tour/rooms/american-history"
import { asianArt } from "@/components/museum/tour/rooms/asian-art"
import { hirshhorn } from "@/components/museum/tour/rooms/hirshhorn"
import { portrait } from "@/components/museum/tour/rooms/portrait"
import { TourCollection } from "@/components/museum/tour/tour-collection"
import { type MuseumVisit, museumVisits } from "@/lib/museum-visit"
import { specimens } from "@/lib/natural-history-specimens"
import "../museum-editorial.css"

export const metadata = {
  title: "Khám phá các bảo tàng",
  description:
    "Sáu bảo tàng Smithsonian, trắc nghiệm chọn nơi ghé trước, bản đồ National Mall, lịch trình một ngày, sảnh 3D đi bộ được và sáu phòng hiện vật 3D.",
}

const rooms: Record<MuseumVisit["slug"], { image: string; teaser: string; count: number }> = {
  "lich-su-tu-nhien": {
    image: "/nhm/04.webp",
    teaser: "Khủng long, voi ma mút và sinh vật biển.",
    count: specimens.length,
  },
  "hang-khong-vu-tru": {
    image: "/air-space/discovery-preview.webp",
    teaser: "Từ Wright Flyer tới kính James Webb.",
    count: airExhibits.length,
  },
  "lich-su-hoa-ky": {
    image: "/tour-3d/american-history/jefferson-desk.webp",
    teaser: "Mở ngăn kéo bàn viết của Jefferson.",
    count: americanHistory.artifacts.length,
  },
  "phong-tranh-chan-dung": {
    image: "/tour-3d/portrait/lincoln-1865.webp",
    teaser: "Đặt hai khuôn mặt Lincoln cạnh nhau.",
    count: portrait.artifacts.length,
  },
  hirshhorn: {
    image: "/tour-3d/hirshhorn/drum.webp",
    teaser: "Thổi gió, đổi nắng, thay chất liệu.",
    count: hirshhorn.artifacts.length,
  },
  "nghe-thuat-chau-a": {
    image: "/tour-3d/asian-art/guang.webp",
    teaser: "Nhấc nắp bình rượu ba nghìn năm tuổi.",
    count: asianArt.artifacts.length,
  },
}

export default function KhamPhaPage() {
  return (
    <div className="gallery-page museum-editorial">
      <MuseumDirectory standalone />
      <MuseumQuiz />
      <MallPlanner />
      <HallInvite />
      <TourCollection
        rooms={museumVisits.map(({ slug, name, tour }) => ({
          slug,
          name,
          href: tour,
          ...rooms[slug],
        }))}
      />
    </div>
  )
}
