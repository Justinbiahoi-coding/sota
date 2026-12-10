import { CATEGORIES, ERA_LABELS, specimens } from "@/lib/natural-history-specimens"
import { ArtifactBrowser } from "./artifact-browser"

const categoryLabels = new Map(CATEGORIES.map(({ id, label }) => [id, label]))
const artifacts = specimens.map((specimen) => {
  const isMammoth = specimen.id === "mammoth"
  return {
    id: specimen.id,
    name: specimen.nameVi,
    category: categoryLabels.get(specimen.category) ?? specimen.family,
    period: ERA_LABELS[specimen.era].vi,
    subtitle: specimen.latin,
    search: [specimen.name, specimen.family, ...specimen.tags].join(" "),
    description: specimen.description,
    image: isMammoth ? "/nhm/05.webp" : "/fossil-hall.webp",
    imageAlt: isMammoth ? "Hình minh họa bộ xương voi ma mút" : "Phòng trưng bày hóa thạch Smithsonian",
    imageCaption: isMammoth ? "Minh họa bộ xương voi ma mút" : "Ảnh không gian trưng bày hóa thạch · Mở mô hình 3D để xem tiêu bản",
    sketchfab: specimen.sketchfabUid,
    facts: [
      { label: "Thời kỳ", value: specimen.eraLabel + " · " + specimen.eraRange },
      ...specimen.traits,
      { label: "Môi trường sống", value: specimen.habitat },
    ],
    note: { label: "Chi tiết cận cảnh", value: specimen.closeup.text },
  }
})

export default function NaturalHistoryPage() {
  return <ArtifactBrowser museum="Lịch sử Tự nhiên" museumHref="/bao-tang/lich-su-tu-nhien" items={artifacts} />
}
