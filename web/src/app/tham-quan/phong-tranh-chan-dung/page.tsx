import PortraitGallery from "@/components/museum/portrait-gallery"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Tham quan — Phòng tranh Chân dung Quốc gia | Sota",
  description:
    "Hành trình qua lịch sử Hoa Kỳ qua chân dung tranh vẽ, nhiếp ảnh của những nhân vật định hình đất nước.",
}

export default function Page() {
  return <PortraitGallery />
}
