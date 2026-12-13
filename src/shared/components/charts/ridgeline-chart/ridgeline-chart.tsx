"use client"

import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { resolveChartColor } from "@/src/shared/components/charts/shared/colors"
import {
  CHART_HOVER_TRANSITION_CLASS,
  chartHoverStyle,
  chartItemHover,
  type ChartTooltipContent,
} from "@/src/shared/components/charts/shared/interaction"
import {
  ChartHoverBox,
  useChartHover,
} from "@/src/shared/components/charts/shared/interactive-box"
import {
  useProgress,
  useTweened,
} from "@/src/shared/components/charts/shared/replay"
import type {
  RidgeRow,
  RidgelineChartProps,
} from "@/src/shared/components/charts/shared/types"

const START_X = 60
const RIGHT_PADDING = 20
const FIRST_BASE = 60
const ROW_STEP = 40
const AMPLITUDE = 46
/** Item ids are `row * RIDGE_ROW_OFFSET + column`; a chart has fewer columns. */
const RIDGE_ROW_OFFSET = 1000

function rowOfRidgeItem(itemId: number): number {
  return Math.floor(itemId / RIDGE_ROW_OFFSET)
}

function columnOfRidgeItem(itemId: number): number {
  return itemId % RIDGE_ROW_OFFSET
}

function ridgeSummary(values: readonly number[]): string {
  const min = Math.min(...values)
  const max = Math.max(...values)
  return `${Math.round(min * 100)}%–${Math.round(max * 100)}%`
}

function RidgePath({
  row,
  index,
  width,
  replayKey,
  activeId,
}: {
  row: RidgeRow
  index: number
  width: number
  replayKey: unknown
  activeId: number | null
}) {
  const progress = useProgress(1000, index * 120, replayKey)
  const values = useTweened(row.values)
  const base = FIRST_BASE + index * ROW_STEP
  const plotWidth = width - START_X - RIGHT_PADDING
  const color = resolveChartColor(row.color, index)
  const lastIndex = Math.max(values.length - 1, 1)
  const columnWidth = Math.max(plotWidth / lastIndex, 1)
  const activeRow = activeId === null ? null : rowOfRidgeItem(activeId)
  const hover = chartItemHover(activeRow, index)

  let path = `M${START_X} ${base}`
  values.forEach((value, pointIndex) => {
    const pointX = START_X + (pointIndex / lastIndex) * plotWidth
    const pointY = base - value * AMPLITUDE * progress
    path += `L${pointX.toFixed(1)} ${pointY.toFixed(1)}`
  })
  path += `L${START_X + plotWidth} ${base}Z`

  return (
    <g
      className={CHART_HOVER_TRANSITION_CLASS}
      style={chartHoverStyle({ hover })}
    >
      <path
        d={path}
        fill={color}
        fillOpacity={hover.active ? 0.6 : 0.3}
        stroke={color}
        strokeWidth={hover.active ? 2.5 : 1.5}
        strokeLinejoin="round"
        className={CHART_HOVER_TRANSITION_CLASS}
      />
      <rect
        data-chart-item={index * RIDGE_ROW_OFFSET}
        x={START_X}
        y={base - AMPLITUDE}
        width={plotWidth}
        height={AMPLITUDE}
        fill="transparent"
        tabIndex={0}
        role="img"
        aria-label={`${row.label}: ${ridgeSummary(row.values)}`}
        className="pointer-events-none"
      />
      {row.values.map((_, pointIndex) => (
        <rect
          key={pointIndex}
          data-chart-item={index * RIDGE_ROW_OFFSET + pointIndex}
          x={Math.max(
            START_X + pointIndex * columnWidth - columnWidth / 2,
            START_X
          )}
          y={base - AMPLITUDE}
          width={columnWidth}
          height={AMPLITUDE}
          fill="transparent"
        />
      ))}
      <text
        x={START_X - 8}
        y={base - 2}
        textAnchor="end"
        fontSize={12}
        className="fill-muted-foreground"
      >
        {row.label}
      </text>
    </g>
  )
}

/** Overlapping ridges, one per category. */
export function RidgelineChart({
  rows,
  width = 360,
  height = 240,
  className,
  ariaLabel,
  replayKey,
}: RidgelineChartProps) {
  const hover = useChartHover({
    contentAt: (itemId) => {
      const rowIndex = rowOfRidgeItem(itemId)
      const row = rows[rowIndex]
      const value = row?.values[columnOfRidgeItem(itemId)]
      if (!row || value === undefined) {
        return null
      }
      return {
        title: row.label,
        value: `${Math.round(value * 100)}`,
        color: resolveChartColor(row.color, rowIndex),
      } satisfies ChartTooltipContent
    },
  })

  return (
    <ChartHoverBox hover={hover}>
      <ChartSvg
        viewBox={`0 0 ${width} ${height}`}
        label={
          ariaLabel ??
          `Ridgeline. ${rows
            .map((row) => `${row.label} ${ridgeSummary(row.values)}`)
            .join(", ")}.`
        }
        className={className}
      >
        {rows.map((row, index) => (
          <RidgePath
            key={row.label}
            row={row}
            index={index}
            width={width}
            replayKey={replayKey}
            activeId={hover.active}
          />
        ))}
      </ChartSvg>
    </ChartHoverBox>
  )
}
