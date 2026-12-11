import { progressLabel } from "@/src/shared/components/charts/shared/accessibility"
import { resolveChartColor } from "@/src/shared/components/charts/shared/colors"
import { prefixSums } from "@/src/shared/components/charts/shared/geometry"
import type { ChartTooltipContent } from "@/src/shared/components/charts/shared/interaction"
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

export function donutTooltip({
  items,
  itemId,
  targetTotal,
  valueFormat,
}: {
  items: ChartDatum[]
  itemId: number
  targetTotal: number
  valueFormat?: (value: number) => string
}): ChartTooltipContent | null {
  const item = items[itemId]
  if (!item) {
    return null
  }
  return {
    title: item.label,
    value: valueFormat
      ? valueFormat(item.value)
      : progressLabel(item.value, targetTotal),
    color: resolveChartColor(item.color, itemId),
  }
}
