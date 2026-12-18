import { CATEGORIES, ERA_LABELS, specimens } from "@/lib/natural-history-specimens"
import { ArtifactBrowser } from "./artifact-browser"

const categoryLabels = new Map(CATEGORIES.map(({ id, label }) => [id, label]))
const artifacts = specimens.map((specimen) => ({
  id: specimen.id,
  name: specimen.nameVi,
  category: categoryLabels.get(specimen.category) ?? specimen.family,
  period: ERA_LABELS[specimen.era].vi,
  subtitle: specimen.latin,
  search: [specimen.name, specimen.family, ...specimen.tags].join(" "),
  description: specimen.description,
  image: specimen.image,
  imageAlt: "Ảnh tiêu bản " + specimen.nameVi + " (" + specimen.latin + ")",
  imageCaption: "Tiêu bản " + specimen.nameVi + " · Mở mô hình 3D để xoay quan sát chi tiết",
  sketchfab: specimen.sketchfabUid,
  facts: [
    { label: "Thời kỳ", value: specimen.eraLabel + " · " + specimen.eraRange },
    ...specimen.traits,
    { label: "Môi trường sống", value: specimen.habitat },
  ],
  note: { label: "Chi tiết cận cảnh", value: specimen.closeup.text },
}))

export default function NaturalHistoryPage() {
  return (
    <ArtifactBrowser
      room="lich-su-tu-nhien"
      museum="Lịch sử Tự nhiên"
      museumHref="/bao-tang/lich-su-tu-nhien"
      items={artifacts}
    />
  )
}
