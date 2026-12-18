import { hirshhorn } from "@/components/museum/tour/rooms/hirshhorn"
import { TourRoom } from "@/components/museum/tour/tour-room"
import { museumVisits } from "@/lib/museum-visit"

export const metadata = {
  title: "Phòng 3D Hirshhorn",
  description:
    "Thử ánh nắng trên tòa nhà hình trụ, thổi gió vào điêu khắc động và đổi chất liệu cho một khối điêu khắc.",
}

export default function Page() {
  return <TourRoom museum={museumVisits[4]} room={hirshhorn} />
}
