"use client"

import { SeriesChart } from "@/src/shared/components/charts/shared/series-chart"
import type { SeriesChartProps } from "@/src/shared/components/charts/shared/types"

/** Smooth series with optional points. */
export function LineChart(props: SeriesChartProps) {
  return <SeriesChart kind="line" {...props} />
}
