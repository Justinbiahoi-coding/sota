import type { Metadata } from "next"
import AirSpacePage from "@/components/museum/air-space-page"

export const metadata: Metadata = {
  title: "Tham quan — Hàng không & Vũ trụ | Sota",
  description: "Khám phá các hiện vật 3D của Bảo tàng Hàng không và Vũ trụ Quốc gia Smithsonian.",
}

export default function Page() {
  return <AirSpacePage />
}
