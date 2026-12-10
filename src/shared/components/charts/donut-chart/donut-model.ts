import { progressLabel } from "@/src/shared/components/charts/shared/accessibility"
import { prefixSums } from "@/src/shared/components/charts/shared/geometry"
import type { ChartDatum } from "@/src/shared/components/charts/shared/types"

export function donutLabel(
  items: ChartDatum[],
  targetTotal: number,
  ariaLabel: string | undefined
) {
  return (
    ariaLabel ??
    `Dona segmentada. ${items
      .map((item) => `${item.label} ${progressLabel(item.value, targetTotal)}`)
      .join(", ")}.`
  )
}

export function donutTotals(
  items: ChartDatum[],
  tweened: number[],
  max: number | undefined
) {
  return {
    total: max ?? (tweened.reduce((sum, value) => sum + value, 0) || 1),
    targetTotal: max ?? (items.reduce((sum, item) => sum + item.value, 0) || 1),
    starts: prefixSums(tweened),
  }
}
