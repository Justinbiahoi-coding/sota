import { portrait } from "@/components/museum/tour/rooms/portrait"
import { TourRoom } from "@/components/museum/tour/tour-room"
import { museumVisits } from "@/lib/museum-visit"

export const metadata = {
  title: "Phòng 3D Phòng tranh Chân dung",
  description:
    "Đi quanh tám chân dung của Smithsonian: mặt nạ Lincoln, tượng Washington của Houdon và khuôn mặt Helen Keller.",
}

export default function Page() {
  return <TourRoom museum={museumVisits[3]} room={portrait} />
}
