import { resolveChartColor } from "@/src/shared/components/charts/shared/colors"
import type { ChartTooltipContent } from "@/src/shared/components/charts/shared/interaction"
import type { ChartSeries } from "@/src/shared/components/charts/shared/types"

export function seriesTooltip({
  labels,
  series,
  unit,
  valueFormat,
  itemId,
}: {
  labels: string[]
  series: ChartSeries[]
  unit: string
  valueFormat: (value: number) => string
  itemId: number
}): ChartTooltipContent | null {
  const label = labels[itemId]
  if (label === undefined) {
    return null
  }
  return {
    title: label,
    rows: series.map((entry, seriesIndex) => ({
      label: entry.label,
      value: `${valueFormat(entry.values[itemId] ?? 0)}${unit}`,
      color: resolveChartColor(entry.color, seriesIndex),
    })),
  }
}
