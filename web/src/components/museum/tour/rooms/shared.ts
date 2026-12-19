import type { Artifact } from "../../artifact-browser"
import type { ModelExhibit } from "../types"

/** Everything a room needs to know about one object. File names are relative to the room folder. */
export type TourObject = Omit<ModelExhibit, "files" | "image" | "imageAlt"> & {
  year: string
  category: string
  period: string
  keywords?: string
  description: string
  facts: { label: string; value: string }[]
  /** Something to look for in the object, and its answer. */
  question: [string, string]
  files?: string[]
  megabytes?: number
  /** Centimetres, for the comparison with a person or a sheet of paper. */
  size?: { width: number; height: number }
  /** Id of another object in the room that can stand beside this one. */
  partner?: string
  thread?: Artifact["thread"]
  /** `name:id` of the record on 3d.si.edu. Studies built for this site have none. */
  scan?: string
}

export type TourRoom = {
  intro: string
  artifacts: Artifact[]
  exhibits: Record<string, ModelExhibit>
  /** Object id to the id of the object it can be compared with. */
  partners: Record<string, string>
}

const CREDIT = "Bản quét Smithsonian Open Access · CC0"

export function buildRoom({
  folder: name,
  intro,
  objects,
}: { folder: string; intro: string; objects: TourObject[] }): TourRoom {
  const folder = `/tour-3d/${name}/`
  const room: TourRoom = { intro, artifacts: [], exhibits: {}, partners: {} }
  for (const object of objects) {
    const {
      year,
      category,
      period,
      keywords,
      description,
      facts,
      question,
      megabytes,
      size,
      partner,
      thread,
      scan,
      files,
      ...model
    } = object
    const image = folder + model.id + ".webp"
    const imageAlt = (model.study ? "Mô hình minh họa: " : "Bản quét 3D: ") + model.name
    room.exhibits[model.id] = {
      ...model,
      image,
      imageAlt,
      files: model.study ? [] : (files ?? [model.id]).map((file) => folder + file + ".glb"),
    }
    if (partner) room.partners[model.id] = partner
    room.artifacts.push({
      id: model.id,
      name: model.name,
      category,
      period,
      subtitle: year,
      search: keywords,
      description,
      image,
      imageAlt,
      imageCaption: model.study
        ? "Mô hình do Sota dựng để minh họa, không phải bản quét hiện vật."
        : `Ảnh dựng từ bản quét 3D. Mô hình tải khoảng ${String(megabytes).replace(".", ",")} MB.`,
      facts,
      note: { label: question[0], value: question[1] },
      scale: size && { ...size, image: folder + model.id + "-cutout.webp" },
      thread,
      source: scan ? { href: "https://3d.si.edu/object/3d/" + scan, label: CREDIT } : undefined,
    })
  }
  return room
}
