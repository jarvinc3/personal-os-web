"use client"

import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { resolveChartColor } from "@/src/shared/components/charts/shared/colors"
import {
  arcPath,
  clamp,
  formatChartValue,
  TAU,
} from "@/src/shared/components/charts/shared/geometry"
import {
  useProgress,
  useTweened,
} from "@/src/shared/components/charts/shared/replay"
import { ChartTooltip } from "@/src/shared/components/charts/shared/tooltip"
import type {
  GridItem,
  RadialGridChartProps,
} from "@/src/shared/components/charts/shared/types"

const CELL_WIDTH = 120
const CELL_HEIGHT = 150
const RADIUS = 46
const THICKNESS = 12

function RadialGridCell({
  item,
  index,
  cols,
  value,
  replayKey,
  valueFormat,
}: {
  item: GridItem
  index: number
  cols: number
  value: number
  replayKey: unknown
  valueFormat: (value: number) => string
}) {
  const progress = useProgress(1000, index * 90, replayKey)
  const fraction = clamp(value / item.max) * progress
  const end = -Math.PI / 2 + Math.min(fraction, 0.999) * TAU
  const column = index % cols
  const row = Math.floor(index / cols)
  const centerX = column * CELL_WIDTH + CELL_WIDTH / 2
  const centerY = row * CELL_HEIGHT + 56
  const color = resolveChartColor(item.color, index)

  return (
    <ChartTooltip
      label={item.label}
      value={`${valueFormat(value)} de ${valueFormat(item.max)}`}
    >
      <g
        tabIndex={0}
        role="img"
        aria-label={`${item.label}: ${valueFormat(value)} de ${valueFormat(item.max)}`}
      >
        <rect
          x={column * CELL_WIDTH}
          y={row * CELL_HEIGHT}
          width={CELL_WIDTH}
          height={CELL_HEIGHT}
          fill="transparent"
        />
        <circle
          cx={centerX}
          cy={centerY}
          r={RADIUS}
          fill="none"
          strokeWidth={THICKNESS}
          strokeOpacity={0.2}
          className="stroke-border"
        />
        {fraction > 0.001 ? (
          <path
            d={arcPath({
              centerX,
              centerY,
              radius: RADIUS,
              startAngle: -Math.PI / 2,
              endAngle: end,
            })}
            fill="none"
            stroke={color}
            strokeWidth={THICKNESS}
            strokeLinecap="round"
          />
        ) : null}
        <text
          x={centerX}
          y={centerY + 6}
          textAnchor="middle"
          fontSize={18}
          fontWeight={500}
          className="fill-foreground"
        >
          {Math.round(value * progress)}
        </text>
        <text
          x={centerX}
          y={centerY + 74}
          textAnchor="middle"
          fontSize={12}
          className="fill-muted-foreground"
        >
          {item.label}
        </text>
      </g>
    </ChartTooltip>
  )
}

/** One progress ring per cell, in a wrapping grid. */
export function RadialGridChart({
  items,
  cols = 3,
  valueFormat = formatChartValue,
  className,
  ariaLabel,
  replayKey,
}: RadialGridChartProps) {
  const tweened = useTweened(items.map((item) => item.value))
  const rows = Math.ceil(items.length / cols)
  const width = cols * CELL_WIDTH
  const height = rows * CELL_HEIGHT
  const label =
    ariaLabel ??
    `Cuadrícula radial. ${items
      .map(
        (item) =>
          `${item.label} ${valueFormat(item.value)} de ${valueFormat(item.max)}`
      )
      .join(", ")}.`

  return (
    <ChartSvg
      viewBox={`0 0 ${width} ${height}`}
      label={label}
      className={className}
    >
      {items.map((item, index) => (
        <RadialGridCell
          key={item.label}
          item={item}
          index={index}
          cols={cols}
          value={tweened[index] ?? 0}
          replayKey={replayKey}
          valueFormat={valueFormat}
        />
      ))}
    </ChartSvg>
  )
}
