"use client"

import { describeChart } from "@/src/shared/components/charts/shared/accessibility"
import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { formatChartValue } from "@/src/shared/components/charts/shared/geometry"
import {
  useProgress,
  useTweened,
} from "@/src/shared/components/charts/shared/replay"
import type { BarChartProps } from "@/src/shared/components/charts/shared/types"

import {
  BAR_ROW_HEIGHT,
  BAR_WIDTH,
  BAR_VERTICAL_HEIGHT,
  HorizontalBars,
  VerticalBars,
  VerticalLabels,
  buildBarColors,
} from "./bar-parts"

/** Bars in vertical, grouped or horizontal form. */
export function BarChart({
  items,
  variant = "stacked",
  seriesLabels = ["Base", "Tapa"],
  seriesColors,
  unit = "",
  stackGap = 4,
  showValues = false,
  valueFormat = formatChartValue,
  className,
  ariaLabel,
  replayKey,
}: BarChartProps) {
  const flat = useTweened(
    items.flatMap((datum) => [datum.value, datum.extra ?? 0])
  )
  const progress = useProgress(900, 0, replayKey)
  const horizontal = variant === "horizontal"
  const height = horizontal
    ? items.length * BAR_ROW_HEIGHT + 4
    : BAR_VERTICAL_HEIGHT
  const colors = buildBarColors(items, seriesColors)
  const scaled = flat.map((value) => value * progress)

  return (
    <ChartSvg
      viewBox={`0 0 ${BAR_WIDTH} ${height}`}
      label={
        ariaLabel ??
        describeChart(
          "Gráfica de barras",
          items.map((item) => ({
            label: item.label,
            value: item.value + (item.extra ?? 0),
          })),
          unit
        )
      }
      className={className}
    >
      {horizontal ? (
        <HorizontalBars
          items={items}
          values={scaled}
          colors={colors}
          showValues={showValues}
          valueFormat={valueFormat}
          unit={unit}
          seriesLabels={seriesLabels}
        />
      ) : (
        <>
          <VerticalBars
            items={items}
            values={scaled}
            grouped={variant === "grouped"}
            stackGap={stackGap}
            colors={colors}
            seriesLabels={seriesLabels}
            unit={unit}
            valueFormat={valueFormat}
          />
          <VerticalLabels items={items} />
        </>
      )}
    </ChartSvg>
  )
}
