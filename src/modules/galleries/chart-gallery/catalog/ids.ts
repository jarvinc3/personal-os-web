import type { ChartGalleryTypeId } from "@/src/modules/galleries/chart-gallery/catalog/types"

/**
 * Type ids live apart from the client variants so a server route can validate
 * the `[type]` param without touching client references.
 */
export const CHART_GALLERY_TYPE_IDS: readonly ChartGalleryTypeId[] = [
  "area",
  "line",
  "bar",
  "donut",
  "sector",
  "rose",
  "radar",
  "radial-bar",
  "radial-grid",
  "gauge",
  "heatmap",
  "ridgeline",
  "progress",
  "waffle",
  "liquid",
]

export function isChartGalleryTypeId(
  value: string
): value is ChartGalleryTypeId {
  return CHART_GALLERY_TYPE_IDS.includes(value as ChartGalleryTypeId)
}
