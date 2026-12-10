"use client"

import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { resolveChartColor } from "@/src/shared/components/charts/shared/colors"
import {
  useProgress,
  useTweened,
} from "@/src/shared/components/charts/shared/replay"
import { ChartTooltip } from "@/src/shared/components/charts/shared/tooltip"
import type {
  RidgeRow,
  RidgelineChartProps,
} from "@/src/shared/components/charts/shared/types"

const START_X = 60
const RIGHT_PADDING = 20
const FIRST_BASE = 60
const ROW_STEP = 40
const AMPLITUDE = 46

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
}: {
  row: RidgeRow
  index: number
  width: number
  replayKey: unknown
}) {
  const progress = useProgress(1000, index * 120, replayKey)
  const values = useTweened(row.values)
  const base = FIRST_BASE + index * ROW_STEP
  const plotWidth = width - START_X - RIGHT_PADDING
  const color = resolveChartColor(row.color, index)
  const lastIndex = Math.max(values.length - 1, 1)

  let path = `M${START_X} ${base}`
  values.forEach((value, pointIndex) => {
    const pointX = START_X + (pointIndex / lastIndex) * plotWidth
    const pointY = base - value * AMPLITUDE * progress
    path += `L${pointX.toFixed(1)} ${pointY.toFixed(1)}`
  })
  path += `L${START_X + plotWidth} ${base}Z`

  return (
    <g>
      <path
        d={path}
        fill={color}
        fillOpacity={0.3}
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <ChartTooltip label={row.label} value={ridgeSummary(row.values)}>
        <rect
          x={START_X}
          y={base - AMPLITUDE}
          width={plotWidth}
          height={AMPLITUDE}
          fill="transparent"
          tabIndex={0}
          role="img"
          aria-label={`${row.label}: ${ridgeSummary(row.values)}`}
        />
      </ChartTooltip>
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
  return (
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
        />
      ))}
    </ChartSvg>
  )
}
