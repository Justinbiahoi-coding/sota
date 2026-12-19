import { asianArt } from "@/components/museum/tour/rooms/asian-art"
import { TourRoom } from "@/components/museum/tour/tour-room"
import { museumVisits } from "@/lib/museum-visit"

export const metadata = {
  title: "Phòng 3D Nghệ thuật châu Á",
  description:
    "Nhấc nắp bình rượu nghi lễ, soi áo Phật Vũ trụ và xem đồ đồng, đá, sứ châu Á của Smithsonian trong không gian 3D.",
}

export default function Page() {
  return <TourRoom museum={museumVisits[5]} room={asianArt} />
}
