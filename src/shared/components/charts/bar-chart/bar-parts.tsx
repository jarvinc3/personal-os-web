"use client"

import { chartColor } from "@/src/shared/components/charts/shared/colors"
import {
  CHART_HOVER_TRANSITION_CLASS,
  chartHoverStyle,
  chartItemHover,
  type ChartItemHover,
} from "@/src/shared/components/charts/shared/interaction"
import { useProgress } from "@/src/shared/components/charts/shared/replay"
import type { BarDatum } from "@/src/shared/components/charts/shared/types"

export const BAR_WIDTH = 320
export const BAR_VERTICAL_HEIGHT = 220
export const BAR_TOP = 16
export const BAR_BOTTOM = 186
export const BAR_LABEL_Y = 206
export const BAR_ROW_HEIGHT = 36
export const BAR_LABEL_WIDTH = 74
export const BAR_Y_AXIS_WIDTH = 40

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

export function tooltipRows({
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

type VerticalBarProps = {
  datum: BarDatum
  index: number
  columnWidth: number
  barWidth: number
  values: number[]
  grouped: boolean
  stackGap: number
  colors: readonly BarColors[]
  seriesLabels: readonly [string, string]
  unit: string
  valueFormat: (value: number) => string
  left: number
  maxValue: number
  hover: ChartItemHover
  replayKey: unknown
}

function VerticalBar({
  datum,
  index,
  columnWidth,
  barWidth,
  values,
  grouped,
  stackGap,
  colors,
  seriesLabels,
  unit,
  valueFormat,
  left,
  maxValue,
  hover,
  replayKey,
}: VerticalBarProps) {
  const progress = useProgress(900, index * 70, replayKey)
  const plotHeight = BAR_BOTTOM - BAR_TOP
  const baseValue = (values[index * 2] ?? 0) * progress
  const capValue = (values[index * 2 + 1] ?? 0) * progress
  const baseHeight = (baseValue / maxValue) * plotHeight
  const capHeight = (capValue / maxValue) * plotHeight
  const columnX = left + index * columnWidth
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
    <g
      data-chart-item={index}
      tabIndex={0}
      role="img"
      aria-label={`${datum.label}: ${rows.map((row) => row.value).join(", ")}`}
      className={CHART_HOVER_TRANSITION_CLASS}
      style={chartHoverStyle({ hover })}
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
  )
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
  left: number
  maxValue: number
  activeId: number | null
  replayKey: unknown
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
  left,
  maxValue,
  activeId,
  replayKey,
}: VerticalBarsProps) {
  const columnWidth = (BAR_WIDTH - left - 12) / Math.max(items.length, 1)
  const hasExtra = items.some((datum) => datum.extra !== undefined)
  const barCount = grouped && hasExtra ? 2 : 1
  const barWidth = grouped
    ? Math.min((columnWidth * 0.72 - (barCount - 1) * 3) / barCount, 22)
    : Math.min(columnWidth * 0.5, 24)

  return items.map((datum, index) => (
    <VerticalBar
      key={datum.label}
      datum={datum}
      index={index}
      columnWidth={columnWidth}
      barWidth={barWidth}
      values={values}
      grouped={grouped}
      stackGap={stackGap}
      colors={colors}
      seriesLabels={seriesLabels}
      unit={unit}
      valueFormat={valueFormat}
      left={left}
      maxValue={maxValue}
      hover={chartItemHover(activeId, index)}
      replayKey={replayKey}
    />
  ))
}

export function VerticalLabels({
  items,
  left,
  xTickEvery,
}: {
  items: BarDatum[]
  left: number
  xTickEvery: number
}) {
  const columnWidth = (BAR_WIDTH - left - 12) / Math.max(items.length, 1)

  return items.map((datum, index) => {
    if (index % xTickEvery !== 0 && index !== items.length - 1) {
      return null
    }
    return (
      <text
        key={datum.label}
        x={left + index * columnWidth + columnWidth / 2}
        y={BAR_LABEL_Y}
        textAnchor="middle"
        fontSize={12}
        className="fill-muted-foreground"
      >
        {datum.label}
      </text>
    )
  })
}

type BarYAxisProps = {
  maxValue: number
  left: number
  tickCount: number
  formatter: (value: number) => string
}

export function BarYAxis({
  maxValue,
  left,
  tickCount,
  formatter,
}: BarYAxisProps) {
  const plotHeight = BAR_BOTTOM - BAR_TOP
  return Array.from({ length: tickCount + 1 }, (_, index) => {
    const value = (maxValue * index) / tickCount
    const y = BAR_BOTTOM - (index / tickCount) * plotHeight
    return (
      <g key={value}>
        {index > 0 ? (
          <line
            x1={left}
            x2={BAR_WIDTH - 12}
            y1={y}
            y2={y}
            className="stroke-border"
          />
        ) : null}
        <text
          x={left - 6}
          y={y + 4}
          textAnchor="end"
          fontSize={12}
          className="fill-muted-foreground"
        >
          {formatter(value)}
        </text>
      </g>
    )
  })
}
