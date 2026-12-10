"use client"

import { describeProgress } from "@/src/shared/components/charts/shared/accessibility"
import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { resolveChartColor } from "@/src/shared/components/charts/shared/colors"
import {
  formatChartValue,
  percentage,
  prefixSums,
} from "@/src/shared/components/charts/shared/geometry"
import {
  useProgress,
  useTweened,
} from "@/src/shared/components/charts/shared/replay"
import { ChartTooltip } from "@/src/shared/components/charts/shared/tooltip"
import type {
  ProgressChartProps,
  ProgressItem,
} from "@/src/shared/components/charts/shared/types"

const WIDTH = 320
const ROWS_TOP = 52
const ROW_HEIGHT = 40
const TOTAL_BAR_HEIGHT = 14

function ProgressRow({
  item,
  index,
  value,
  maxValue,
  unit,
  barHeight,
  valueFormat,
  replayKey,
}: {
  item: ProgressItem
  index: number
  value: number
  maxValue: number
  unit: string
  barHeight: number
  valueFormat: (value: number) => string
  replayKey: unknown
}) {
  const progress = useProgress(900, 180 + index * 120, replayKey)
  const y = ROWS_TOP + index * ROW_HEIGHT
  const color = resolveChartColor(item.color, index)
  const label = `${valueFormat(value)}${unit}`

  return (
    <ChartTooltip label={item.label} value={label}>
      <g tabIndex={0} role="img" aria-label={`${item.label}: ${label}`}>
        <rect x={0} y={y - 14} width={WIDTH} height={34} fill="transparent" />
        <text x={0} y={y} fontSize={13} className="fill-foreground">
          {item.label}
        </text>
        <text
          x={WIDTH}
          y={y}
          textAnchor="end"
          fontSize={13}
          className="fill-muted-foreground"
        >
          {label}
        </text>
        <rect
          x={0}
          y={y + 8}
          width={WIDTH}
          height={barHeight}
          rx={4}
          fill="var(--border)"
          fillOpacity={0.4}
        />
        <rect
          x={0}
          y={y + 8}
          width={Math.max((value / maxValue) * WIDTH * progress, 0)}
          height={barHeight}
          rx={4}
          fill={color}
        />
      </g>
    </ChartTooltip>
  )
}

/** Segmented total bar plus one bar per item. */
export function ProgressChart({
  items,
  unit = "",
  showRows = true,
  trackColor,
  barHeight = 8,
  valueFormat = formatChartValue,
  className,
  ariaLabel,
  replayKey,
}: ProgressChartProps) {
  const tweened = useTweened(items.map((item) => item.value))
  const total = tweened.reduce((sum, value) => sum + value, 0) || 1
  const maxValue = Math.max(1, ...tweened)
  const targetTotal = items.reduce((sum, item) => sum + item.value, 0) || 1
  const barProgress = useProgress(1000, 0, replayKey)
  const height = showRows ? ROWS_TOP + items.length * ROW_HEIGHT : 34
  const starts = prefixSums(tweened)

  return (
    <ChartSvg
      viewBox={`0 0 ${WIDTH} ${height}`}
      label={
        ariaLabel ?? describeProgress("Progreso por categoría", items, unit)
      }
      className={className}
    >
      {trackColor ? (
        <rect
          x={0}
          y={8}
          width={WIDTH}
          height={TOTAL_BAR_HEIGHT}
          rx={7}
          fill={trackColor}
        />
      ) : null}
      {items.map((item, index) => {
        const start = ((starts[index] ?? 0) / total) * WIDTH * barProgress
        const length = ((tweened[index] ?? 0) / total) * WIDTH * barProgress
        const color = resolveChartColor(item.color, index)
        const label = `${valueFormat(item.value)}${unit}`
        const percent = percentage(item.value, targetTotal)

        return (
          <ChartTooltip
            key={item.label}
            label={item.label}
            value={`${label} · ${Math.round(percent)}%`}
          >
            <rect
              x={start + (index === 0 ? 0 : 1.5)}
              y={8}
              width={Math.max(length - 3, 0)}
              height={TOTAL_BAR_HEIGHT}
              rx={7}
              fill={color}
              tabIndex={0}
              role="img"
              aria-label={`${item.label}: ${label}, ${Math.round(percent)}%`}
            />
          </ChartTooltip>
        )
      })}
      {showRows
        ? items.map((item, index) => (
            <ProgressRow
              key={item.label}
              item={item}
              index={index}
              value={tweened[index] ?? 0}
              maxValue={maxValue}
              unit={unit}
              barHeight={barHeight}
              valueFormat={valueFormat}
              replayKey={replayKey}
            />
          ))
        : null}
    </ChartSvg>
  )
}
