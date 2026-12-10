import { chartMax } from "@/src/shared/components/charts/shared/geometry"
import type {
  BarChartProps,
  BarDatum,
} from "@/src/shared/components/charts/shared/types"

import {
  BAR_ROW_HEIGHT,
  BAR_VERTICAL_HEIGHT,
  buildBarColors,
} from "./bar-parts"

type BarChartModelInput = {
  items: BarDatum[]
  variant: NonNullable<BarChartProps["variant"]>
  showYAxis: boolean
  yAxisWidth: number
  seriesColors?: readonly [string, string]
}

/** Layout values shared by the chart body and its optional axis. */
export function barChartModel({
  items,
  variant,
  showYAxis,
  yAxisWidth,
  seriesColors,
}: BarChartModelInput) {
  const horizontal = variant === "horizontal"
  const dataMax = Math.max(
    1,
    ...items.map((datum) => {
      return variant === "grouped"
        ? Math.max(datum.value, datum.extra ?? 0)
        : datum.value + (datum.extra ?? 0)
    })
  )
  return {
    horizontal,
    dataMax,
    maxValue: showYAxis ? dataMax : chartMax([dataMax], 1.08),
    left: 12 + (showYAxis ? yAxisWidth : 0),
    height: horizontal
      ? items.length * BAR_ROW_HEIGHT + 4
      : BAR_VERTICAL_HEIGHT,
    colors: buildBarColors(items, seriesColors),
  }
}
