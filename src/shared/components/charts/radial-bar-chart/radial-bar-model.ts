import { resolveChartColor } from "@/src/shared/components/charts/shared/colors"
import { clamp } from "@/src/shared/components/charts/shared/geometry"
import type { ChartTooltipContent } from "@/src/shared/components/charts/shared/interaction"
import type { RadialCategory } from "@/src/shared/components/charts/shared/types"

/** Row items live above `ROW_BASE`; segments use `row * SEGMENT_STRIDE + column`. */
const ROW_BASE = 1000
const SEGMENT_STRIDE = 10

export function itemIdOfRow(rowIndex: number): number {
  return ROW_BASE + rowIndex
}

/** Share of the radial track, capped when a value outgrows a new scale. */
export function radialBarFraction(value: number, max: number): number {
  return clamp(value / Math.max(max, 1))
}

export function itemIdOfSegment(rowIndex: number, columnIndex: number): number {
  return rowIndex * SEGMENT_STRIDE + columnIndex
}

export function rowOfItem(itemId: number | null): number | null {
  if (itemId === null) {
    return null
  }
  if (itemId >= ROW_BASE) {
    return itemId - ROW_BASE
  }
  return Math.floor(itemId / SEGMENT_STRIDE)
}

export function radialBarTooltip({
  categories,
  itemId,
  valueFormat,
}: {
  categories: RadialCategory[]
  itemId: number
  valueFormat: (value: number) => string
}): ChartTooltipContent | null {
  if (itemId >= ROW_BASE) {
    const category = categories[itemId - ROW_BASE]
    if (!category) {
      return null
    }
    return {
      title: category.label,
      rows: category.segments.map((segment, index) => ({
        label: segment.label,
        value: valueFormat(segment.value),
        color: resolveChartColor(segment.color, index),
      })),
    }
  }
  const category = categories[Math.floor(itemId / SEGMENT_STRIDE)]
  const segmentIndex = itemId % SEGMENT_STRIDE
  const segment = category?.segments[segmentIndex]
  if (!category || !segment) {
    return null
  }
  return {
    title: `${category.label}, ${segment.label}`,
    value: valueFormat(segment.value),
    color: resolveChartColor(segment.color, segmentIndex),
  }
}
