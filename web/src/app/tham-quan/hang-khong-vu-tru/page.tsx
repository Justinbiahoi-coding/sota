import { AirModelGallery } from "@/components/museum/air-space/model-gallery"
import "@/components/museum/air-space/air-space.css"

export const metadata = {
  title: "Phòng 3D Hàng không và Vũ trụ",
  description: "Khám phá các mô hình hiện vật hàng không và vũ trụ của Smithsonian.",
}

export default function Page() {
  return <AirModelGallery />
}
