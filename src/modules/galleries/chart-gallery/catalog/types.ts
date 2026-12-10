import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

export type ChartGalleryTypeId =
  | "area"
  | "line"
  | "bar"
  | "donut"
  | "sector"
  | "rose"
  | "radar"
  | "radial-bar"
  | "radial-grid"
  | "gauge"
  | "heatmap"
  | "ridgeline"
  | "progress"
  | "waffle"
  | "liquid"

export type ChartGalleryType = {
  id: ChartGalleryTypeId
  name: string
  description: string
  icon: LucideIcon
}

export type ChartDemoState = {
  replayKey: number
  dataVersion: number
}

export type ChartGalleryVariant = {
  id: string
  label: string
  code: string
  render: (state: ChartDemoState) => ReactNode
}

export type ChartGalleryEntry = {
  type: ChartGalleryType
  variants: readonly ChartGalleryVariant[]
}
