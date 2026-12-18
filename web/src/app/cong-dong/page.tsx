import { CommunityHub } from "@/components/community/community-hub"
import { Suspense } from "react"
import "../museum-editorial.css"

export const metadata = {
  title: "Cộng đồng",
  description:
    "Sổ lưu bút của sáu bảo tàng Smithsonian: chấm sao nơi bạn đã tới, kể lại điều bạn thấy và trả lời những khách tham quan khác.",
}

export default function CommunityPage() {
  return (
    <Suspense fallback={<div className="gallery-page" aria-busy="true" />}>
      <CommunityHub />
    </Suspense>
  )
}
