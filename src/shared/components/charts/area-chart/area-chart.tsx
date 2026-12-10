"use client"

import { SeriesChart } from "@/src/shared/components/charts/shared/series-chart"
import type { SeriesChartProps } from "@/src/shared/components/charts/shared/types"

/** Filled series under the curve; pass `stacked` for stacked areas. */
export function AreaChart(props: SeriesChartProps) {
  return <SeriesChart kind="area" {...props} />
}
