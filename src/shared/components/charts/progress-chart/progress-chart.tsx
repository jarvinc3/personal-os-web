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
const BAR_TOP = 8
const DEFAULT_TOTAL_BAR_HEIGHT = 14

function ProgressRow({
  item,
  index,
  value,
  maxValue,
  unit,
  barHeight,
  valueFormat,
  interactive,
  progress,
}: {
  item: ProgressItem
  index: number
  value: number
  maxValue: number
  unit: string
  barHeight: number
  valueFormat: (value: number) => string
  interactive: boolean
  progress: number
}) {
  const y = ROWS_TOP + index * ROW_HEIGHT
  const color = resolveChartColor(item.color, index)
  const label = `${valueFormat(value)}${unit}`

  const row = (
    <g
      tabIndex={interactive ? 0 : undefined}
      role={interactive ? "img" : undefined}
      aria-hidden={interactive ? undefined : true}
      aria-label={interactive ? `${item.label}: ${label}` : undefined}
    >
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
  )

  return interactive ? (
    <ChartTooltip label={item.label} value={label}>
      {row}
    </ChartTooltip>
  ) : (
    row
  )
}

function progressTotals(
  items: ProgressItem[],
  tweened: number[],
  max: number | undefined
) {
  const total = max ?? (tweened.reduce((sum, value) => sum + value, 0) || 1)
  return {
    total,
    targetTotal: max ?? (items.reduce((sum, item) => sum + item.value, 0) || 1),
    maxValue: Math.max(1, ...tweened),
    starts: prefixSums(tweened),
  }
}

function progressFrame({
  showRows,
  rowCount,
  totalBarHeight,
  animate,
  progress,
}: {
  showRows: boolean
  rowCount: number
  totalBarHeight: number
  animate: boolean
  progress: number
}) {
  return {
    barTop: showRows ? BAR_TOP : 0,
    height: showRows ? ROWS_TOP + rowCount * ROW_HEIGHT : totalBarHeight,
    shownProgress: animate ? progress : 1,
  }
}

type ProgressTopSegmentProps = {
  item: ProgressItem
  index: number
  count: number
  start: number
  length: number
  barTop: number
  totalBarHeight: number
  totalBarRadius: number
  targetTotal: number
  unit: string
  valueFormat: (value: number) => string
  interactive: boolean
}

function ProgressTopSegment({
  item,
  index,
  count,
  start,
  length,
  barTop,
  totalBarHeight,
  totalBarRadius,
  targetTotal,
  unit,
  valueFormat,
  interactive,
}: ProgressTopSegmentProps) {
  const label = `${valueFormat(item.value)}${unit}`
  const percent = percentage(item.value, targetTotal)
  const segmentGap = count > 1 ? 3 : 0
  const segment = (
    <rect
      key={item.label}
      x={start + (index === 0 ? 0 : segmentGap / 2)}
      y={barTop}
      width={Math.max(length - segmentGap, 0)}
      height={totalBarHeight}
      rx={totalBarRadius}
      fill={resolveChartColor(item.color, index)}
      tabIndex={interactive ? 0 : undefined}
      role={interactive ? "img" : undefined}
      aria-hidden={interactive ? undefined : true}
      aria-label={
        interactive
          ? `${item.label}: ${label}, ${Math.round(percent)}%`
          : undefined
      }
    />
  )

  return interactive ? (
    <ChartTooltip
      label={item.label}
      value={`${label} · ${Math.round(percent)}%`}
    >
      {segment}
    </ChartTooltip>
  ) : (
    segment
  )
}

/** Segmented total bar plus one bar per item. */
export function ProgressChart({
  items,
  unit = "",
  showRows = true,
  interactive = true,
  animate = false,
  max,
  trackColor,
  barHeight = 8,
  totalBarHeight = DEFAULT_TOTAL_BAR_HEIGHT,
  valueFormat = formatChartValue,
  className,
  ariaLabel,
  replayKey,
}: ProgressChartProps) {
  const tweened = useTweened(items.map((item) => item.value))
  const { total, targetTotal, maxValue, starts } = progressTotals(
    items,
    tweened,
    max
  )
  const totalBarRadius = Math.min(totalBarHeight / 2, 7)
  const progress = useProgress(1000, 0, replayKey)
  const { barTop, height, shownProgress } = progressFrame({
    showRows,
    rowCount: items.length,
    totalBarHeight,
    animate,
    progress,
  })

  return (
    <ChartSvg
      viewBox={`0 0 ${WIDTH} ${height}`}
      label={
        ariaLabel ?? describeProgress("Progreso por categoría", items, unit)
      }
      interactive={interactive}
      className={className}
    >
      {trackColor ? (
        <rect
          x={0}
          y={barTop}
          width={WIDTH}
          height={totalBarHeight}
          rx={totalBarRadius}
          fill={trackColor}
        />
      ) : null}
      {items.map((item, index) => {
        const start = ((starts[index] ?? 0) / total) * WIDTH * shownProgress
        const length = ((tweened[index] ?? 0) / total) * WIDTH * shownProgress
        return (
          <ProgressTopSegment
            key={item.label}
            item={item}
            index={index}
            count={items.length}
            start={start}
            length={length}
            barTop={barTop}
            totalBarHeight={totalBarHeight}
            totalBarRadius={totalBarRadius}
            targetTotal={targetTotal}
            unit={unit}
            valueFormat={valueFormat}
            interactive={interactive}
          />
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
              interactive={interactive}
              progress={shownProgress}
            />
          ))
        : null}
    </ChartSvg>
  )
}
