"use client"

import { chartColor } from "@/src/shared/components/charts/shared/colors"
import { chartMax } from "@/src/shared/components/charts/shared/geometry"
import { ChartTooltip } from "@/src/shared/components/charts/shared/tooltip"
import type { BarDatum } from "@/src/shared/components/charts/shared/types"

export const BAR_WIDTH = 320
export const BAR_VERTICAL_HEIGHT = 220
export const BAR_TOP = 16
export const BAR_BOTTOM = 186
export const BAR_LABEL_Y = 206
export const BAR_ROW_HEIGHT = 36
export const BAR_LABEL_WIDTH = 74

export type BarColors = { base: string; cap: string }

export function buildBarColors(
  items: readonly BarDatum[],
  seriesColors?: readonly [string, string]
): BarColors[] {
  return items.map((datum) => ({
    base: datum.color ?? seriesColors?.[0] ?? chartColor(0),
    cap: seriesColors?.[1] ?? chartColor(1),
  }))
}

function tooltipRows({
  datum,
  baseColor,
  capColor,
  seriesLabels,
  unit,
  valueFormat,
  baseValue,
  capValue,
}: {
  datum: BarDatum
  baseColor: string
  capColor: string
  seriesLabels: readonly [string, string]
  unit: string
  valueFormat: (value: number) => string
  baseValue: number
  capValue: number
}) {
  const rows = [
    {
      label: seriesLabels[0],
      value: `${valueFormat(baseValue)}${unit}`,
      color: baseColor,
    },
  ]
  if (datum.extra !== undefined) {
    rows.push({
      label: seriesLabels[1],
      value: `${valueFormat(capValue)}${unit}`,
      color: capColor,
    })
  }
  return rows
}

type VerticalBarsProps = {
  items: BarDatum[]
  values: number[]
  grouped: boolean
  stackGap: number
  colors: readonly BarColors[]
  seriesLabels: readonly [string, string]
  unit: string
  valueFormat: (value: number) => string
}

export function VerticalBars({
  items,
  values,
  grouped,
  stackGap,
  colors,
  seriesLabels,
  unit,
  valueFormat,
}: VerticalBarsProps) {
  const columnWidth = (BAR_WIDTH - 24) / Math.max(items.length, 1)
  const hasExtra = items.some((datum) => datum.extra !== undefined)
  const barCount = grouped && hasExtra ? 2 : 1
  const barWidth = grouped
    ? Math.min((columnWidth * 0.72 - (barCount - 1) * 3) / barCount, 22)
    : Math.min(columnWidth * 0.5, 24)
  const maxValue = chartMax(
    grouped
      ? values
      : items.map(
          (_, index) => values[index * 2]! + (values[index * 2 + 1] ?? 0)
        ),
    1.08
  )
  const plotHeight = BAR_BOTTOM - BAR_TOP

  return items.map((datum, index) => {
    const baseValue = values[index * 2] ?? 0
    const capValue = values[index * 2 + 1] ?? 0
    const baseHeight = (baseValue / maxValue) * plotHeight
    const capHeight = (capValue / maxValue) * plotHeight
    const columnX = 12 + index * columnWidth
    const groupX = columnX + columnWidth / 2 - barWidth / 2
    const capGap = capHeight > 0 ? stackGap : 0
    const radius = Math.min(barWidth / 2, grouped ? 8 : 10)
    const color = colors[index]!
    const rows = tooltipRows({
      datum,
      baseColor: color.base,
      capColor: color.cap,
      seriesLabels,
      unit,
      valueFormat,
      baseValue: datum.value,
      capValue: datum.extra ?? 0,
    })

    return (
      <ChartTooltip key={datum.label} label={datum.label} rows={rows}>
        <g
          tabIndex={0}
          role="img"
          aria-label={`${datum.label}: ${rows
            .map((row) => row.value)
            .join(", ")}`}
        >
          <rect
            x={columnX}
            y={BAR_TOP}
            width={columnWidth}
            height={plotHeight}
            fill="transparent"
          />
          <rect
            x={groupX}
            y={BAR_BOTTOM - baseHeight}
            width={barWidth}
            height={Math.max(baseHeight, 0)}
            rx={radius}
            fill={color.base}
          />
          {datum.extra !== undefined && grouped ? (
            <rect
              x={groupX + barWidth + 3}
              y={BAR_BOTTOM - capHeight}
              width={barWidth}
              height={Math.max(capHeight, 0)}
              rx={radius}
              fill={color.cap}
            />
          ) : null}
          {datum.extra !== undefined && !grouped ? (
            <rect
              x={groupX}
              y={BAR_BOTTOM - baseHeight - capGap - capHeight}
              width={barWidth}
              height={Math.max(capHeight, 0)}
              rx={radius}
              fill={color.cap}
            />
          ) : null}
        </g>
      </ChartTooltip>
    )
  })
}

export function VerticalLabels({ items }: { items: BarDatum[] }) {
  const columnWidth = (BAR_WIDTH - 24) / Math.max(items.length, 1)

  return items.map((datum, index) => (
    <text
      key={datum.label}
      x={12 + index * columnWidth + columnWidth / 2}
      y={BAR_LABEL_Y}
      textAnchor="middle"
      fontSize={12}
      className="fill-muted-foreground"
    >
      {datum.label}
    </text>
  ))
}

type HorizontalBarsProps = {
  items: BarDatum[]
  values: number[]
  colors: readonly BarColors[]
  showValues: boolean
  valueFormat: (value: number) => string
  unit: string
  seriesLabels: readonly [string, string]
}

export function HorizontalBars({
  items,
  values,
  colors,
  showValues,
  valueFormat,
  unit,
  seriesLabels,
}: HorizontalBarsProps) {
  const valueGutter = showValues ? 54 : 0
  const startX = BAR_LABEL_WIDTH + 8
  const endX = BAR_WIDTH - 6 - valueGutter
  const maxValue = chartMax(
    items.map((_, index) => values[index * 2]! + (values[index * 2 + 1] ?? 0)),
    1.08
  )
  const scale = (endX - startX) / maxValue

  return items.map((datum, index) => {
    const baseValue = values[index * 2] ?? 0
    const capValue = values[index * 2 + 1] ?? 0
    const baseWidth = Math.max(baseValue * scale, 0)
    const capWidth = Math.max(capValue * scale, 0)
    const rowY = index * BAR_ROW_HEIGHT
    const barY = rowY + (BAR_ROW_HEIGHT - 16) / 2
    const color = colors[index]!
    const rows = tooltipRows({
      datum,
      baseColor: color.base,
      capColor: color.cap,
      seriesLabels,
      unit,
      valueFormat,
      baseValue: datum.value,
      capValue: datum.extra ?? 0,
    })
    const total = datum.value + (datum.extra ?? 0)

    return (
      <ChartTooltip key={datum.label} label={datum.label} rows={rows}>
        <g
          tabIndex={0}
          role="img"
          aria-label={`${datum.label}: ${valueFormat(total)}${unit}`}
        >
          <rect
            x={0}
            y={rowY}
            width={BAR_WIDTH}
            height={BAR_ROW_HEIGHT}
            fill="transparent"
          />
          <text
            x={BAR_LABEL_WIDTH}
            y={rowY + BAR_ROW_HEIGHT / 2 + 4}
            textAnchor="end"
            fontSize={12}
            className="fill-muted-foreground"
          >
            {datum.label}
          </text>
          <rect
            x={startX}
            y={barY}
            width={baseWidth}
            height={16}
            rx={7}
            fill={color.base}
          />
          {datum.extra !== undefined ? (
            <rect
              x={startX + baseWidth + 3}
              y={barY}
              width={capWidth}
              height={16}
              rx={7}
              fill={color.cap}
            />
          ) : null}
          {showValues ? (
            <text
              x={BAR_WIDTH - 2}
              y={rowY + BAR_ROW_HEIGHT / 2 + 4}
              textAnchor="end"
              fontSize={12}
              className="fill-muted-foreground"
            >
              {valueFormat(total)}
              {unit}
            </text>
          ) : null}
        </g>
      </ChartTooltip>
    )
  })
}
