export type Vec3 = [number, number, number]

/** A numbered point on the object. `at` and `from` use the units of the model file. */
export type Hotspot = {
  title: string
  text: string
  at: Vec3
  /** Direction the surface faces, so the camera knows where to stand. */
  from: Vec3
  /** The file this point belongs to, so that it follows a lid or a drawer. */
  part?: number
}

export type RangeControl = {
  kind: "range"
  id: string
  label: string
  min: number
  max: number
  step: number
  value: number
  /** Short words for both ends of the slider. */
  ends: [string, string]
  /** Slides one file of a multi-part scan by this offset when the slider is at `max`. */
  move?: { file: number; offset: Vec3 }
}

export type ChoiceControl = {
  kind: "choice"
  id: string
  label: string
  value: string
  options: { id: string; label: string }[]
}

export type ModelControl = RangeControl | ChoiceControl

export type StudyId = "drum" | "courtyard" | "ring" | "mobile" | "matter"

export type ModelExhibit = {
  id: string
  name: string
  image: string
  imageAlt: string
  /** Public URLs of the model files. Empty when the model is built in code. */
  files: string[]
  viewingAngle: Vec3
  /** Turns a model so that its longest side stands up. */
  standUpright?: boolean
  /** Pale plaster needs less light than dark bronze. */
  exposure?: number
  /** Share of the usual viewing distance at the start. Below 1 stands closer. */
  closeness?: number
  /** Draws a soft shadow below objects that rest on a surface. */
  grounded?: boolean
  /** A wall relief, scanned from the front only. */
  relief?: boolean
  hotspots?: Hotspot[]
  controls?: ModelControl[]
  study?: StudyId
}

export type HotspotPosition = { x: number; y: number; visible: boolean }
