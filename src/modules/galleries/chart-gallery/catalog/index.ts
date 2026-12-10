import { areaEntry } from "@/src/modules/galleries/chart-gallery/catalog/variants/area"
import { barEntry } from "@/src/modules/galleries/chart-gallery/catalog/variants/bar"
import { donutEntry } from "@/src/modules/galleries/chart-gallery/catalog/variants/donut"
import { heatmapEntry } from "@/src/modules/galleries/chart-gallery/catalog/variants/heatmap"
import { lineEntry } from "@/src/modules/galleries/chart-gallery/catalog/variants/line"
import {
  roseEntry,
  sectorEntry,
} from "@/src/modules/galleries/chart-gallery/catalog/variants/polar"
import { radarEntry } from "@/src/modules/galleries/chart-gallery/catalog/variants/radar"
import {
  gaugeEntry,
  radialBarEntry,
  radialGridEntry,
} from "@/src/modules/galleries/chart-gallery/catalog/variants/radial"
import { ridgelineEntry } from "@/src/modules/galleries/chart-gallery/catalog/variants/ridgeline"
import {
  liquidEntry,
  progressEntry,
  waffleEntry,
} from "@/src/modules/galleries/chart-gallery/catalog/variants/progress"
import type {
  ChartGalleryEntry,
  ChartGalleryTypeId,
} from "@/src/modules/galleries/chart-gallery/catalog/types"

export const CHART_GALLERY_ENTRIES: readonly ChartGalleryEntry[] = [
  areaEntry,
  lineEntry,
  barEntry,
  donutEntry,
  sectorEntry,
  roseEntry,
  radarEntry,
  radialBarEntry,
  radialGridEntry,
  gaugeEntry,
  heatmapEntry,
  ridgelineEntry,
  progressEntry,
  waffleEntry,
  liquidEntry,
]

export const CHART_GALLERY_TYPES = CHART_GALLERY_ENTRIES.map(
  (entry) => entry.type
)

export function chartGalleryEntry(id: string): ChartGalleryEntry | undefined {
  return CHART_GALLERY_ENTRIES.find((entry) => entry.type.id === id)
}

export function isChartGalleryTypeId(
  value: string
): value is ChartGalleryTypeId {
  return CHART_GALLERY_ENTRIES.some((entry) => entry.type.id === value)
}

export type { ChartGalleryEntry, ChartGalleryTypeId }
