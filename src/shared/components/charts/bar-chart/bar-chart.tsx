"use client"

import { describeChart } from "@/src/shared/components/charts/shared/accessibility"
import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { formatChartValue } from "@/src/shared/components/charts/shared/geometry"
import {
  useProgress,
  useTweened,
} from "@/src/shared/components/charts/shared/replay"
import type { BarChartProps } from "@/src/shared/components/charts/shared/types"

import { HorizontalBars } from "./bar-horizontal"
import { barChartModel } from "./bar-model"
import { BAR_WIDTH, BarYAxis, VerticalBars, VerticalLabels } from "./bar-parts"

/** Bars in vertical, grouped or horizontal form. */
export function BarChart({
  items,
  variant = "stacked",
  seriesLabels = ["Base", "Tapa"],
  seriesColors,
  unit = "",
  stackGap = 4,
  showValues = false,
  valueGutter = 54,
  showYAxis = false,
  yAxisFormatter = formatChartValue,
  yAxisWidth = 40,
  yTickCount = 4,
  xTickEvery = 1,
  valueFormat = formatChartValue,
  className,
  ariaLabel,
  replayKey,
}: BarChartProps) {
  const flat = useTweened(
    items.flatMap((datum) => [datum.value, datum.extra ?? 0])
  )
  const progress = useProgress(900, 0, replayKey)
  const { horizontal, dataMax, maxValue, left, height, colors } = barChartModel(
    {
      items,
      variant,
      showYAxis,
      yAxisWidth,
      seriesColors,
    }
  )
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
          valueGutter={valueGutter}
          valueFormat={valueFormat}
          unit={unit}
          seriesLabels={seriesLabels}
        />
      ) : (
        <>
          {showYAxis ? (
            <BarYAxis
              maxValue={dataMax}
              left={left}
              tickCount={yTickCount}
              formatter={yAxisFormatter}
            />
          ) : null}
          <VerticalBars
            items={items}
            values={scaled}
            grouped={variant === "grouped"}
            stackGap={stackGap}
            colors={colors}
            seriesLabels={seriesLabels}
            unit={unit}
            valueFormat={valueFormat}
            left={left}
            maxValue={maxValue}
          />
          <VerticalLabels items={items} left={left} xTickEvery={xTickEvery} />
        </>
      )}
    </ChartSvg>
  )
}
