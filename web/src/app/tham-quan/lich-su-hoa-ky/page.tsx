import { americanHistory } from "@/components/museum/tour/rooms/american-history"
import { TourRoom } from "@/components/museum/tour/tour-room"
import { museumVisits } from "@/lib/museum-visit"

export const metadata = {
  title: "Phòng 3D Lịch sử Hoa Kỳ",
  description:
    "Xoay, mở và soi đèn tám hiện vật của Bảo tàng Lịch sử Hoa Kỳ, từ bàn viết của Jefferson đến chim bồ câu Cher Ami.",
}

export default function Page() {
  return <TourRoom museum={museumVisits[2]} room={americanHistory} />
}
