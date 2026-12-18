import { MuseumHall } from "@/components/museum/hall/museum-hall"
import "../museum-editorial.css"

export const metadata = {
  title: "Sảnh Sota 3D",
  description:
    "Đi bộ qua một sảnh 3D với mười tám hiện vật tiêu biểu của sáu bảo tàng Smithsonian, mỗi bảo tàng một gian.",
}

export default function Page() {
  return (
    <div className="gallery-page museum-editorial">
      <MuseumHall />
    </div>
  )
}
