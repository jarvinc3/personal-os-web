"use client"

import type { ReactElement, ReactNode } from "react"

import { progressLabel } from "@/src/shared/components/charts/shared/accessibility"
import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { resolveChartColor } from "@/src/shared/components/charts/shared/colors"
import { TAU, prefixSums } from "@/src/shared/components/charts/shared/geometry"
import { ChartLegend } from "@/src/shared/components/charts/shared/legend"
import {
  useProgress,
  useTweened,
} from "@/src/shared/components/charts/shared/replay"
import { ChartTooltip } from "@/src/shared/components/charts/shared/tooltip"
import type {
  ChartDatum,
  DonutChartProps,
} from "@/src/shared/components/charts/shared/types"
import { cn } from "@/src/shared/lib/utils"

type DonutSegmentProps = {
  item: ChartDatum
  index: number
  center: number
  radius: number
  circumference: number
  start: number
  length: number
  inset: number
  gap: number
  thickness: number
  progress: number
  targetTotal: number
  valueFormat?: (value: number) => string
  interactive: boolean
}

function DonutSegment({
  item,
  index,
  center,
  radius,
  circumference,
  start,
  length,
  inset,
  gap,
  thickness,
  progress,
  targetTotal,
  valueFormat,
  interactive,
}: DonutSegmentProps): ReactElement {
  const percent = progressLabel(item.value, targetTotal)
  const dash = Math.max(length * progress - gap - thickness, 0)
  const circle = (
    <circle
      cx={center}
      cy={center}
      r={radius}
      fill="none"
      stroke={resolveChartColor(item.color, index)}
      strokeWidth={thickness}
      strokeLinecap="round"
      strokeDasharray={`${dash} ${circumference}`}
      strokeDashoffset={-(start + inset)}
      transform={`rotate(-90 ${center} ${center})`}
      tabIndex={interactive ? 0 : undefined}
      role={interactive ? "img" : undefined}
      aria-hidden={interactive ? undefined : true}
      aria-label={interactive ? `${item.label}: ${percent}` : undefined}
    />
  )

  if (!interactive) {
    return circle
  }

  return (
    <ChartTooltip
      label={item.label}
      value={valueFormat ? valueFormat(item.value) : percent}
    >
      {circle}
    </ChartTooltip>
  )
}

type DonutSegmentsProps = {
  items: ChartDatum[]
  tweened: number[]
  starts: number[]
  total: number
  center: number
  radius: number
  circumference: number
  inset: number
  gap: number
  thickness: number
  progress: number
  targetTotal: number
  valueFormat?: (value: number) => string
  interactive: boolean
}

function DonutSegments({
  items,
  tweened,
  starts,
  total,
  center,
  radius,
  circumference,
  inset,
  gap,
  thickness,
  progress,
  targetTotal,
  valueFormat,
  interactive,
}: DonutSegmentsProps) {
  return items.map((item, index) => {
    const length = ((tweened[index] ?? 0) / total) * circumference
    return (
      <DonutSegment
        key={item.label}
        item={item}
        index={index}
        center={center}
        radius={radius}
        circumference={circumference}
        start={((starts[index] ?? 0) / total) * circumference}
        length={length}
        inset={inset}
        gap={gap}
        thickness={thickness}
        progress={progress}
        targetTotal={targetTotal}
        valueFormat={valueFormat}
        interactive={interactive}
      />
    )
  })
}

function DonutCenter({
  center,
  showLegend,
  total,
}: {
  center?: ReactNode
  showLegend: boolean
  total: number
}) {
  if (!center && !showLegend) {
    return null
  }
  return (
    <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-center">
      {center ?? (
        <span className="text-[22px] font-medium tabular-nums">
          {Math.round(total)}
        </span>
      )}
    </span>
  )
}

function DonutLegend({
  items,
  targetTotal,
  valueFormat,
}: {
  items: ChartDatum[]
  targetTotal: number
  valueFormat?: (value: number) => string
}) {
  return (
    <ChartLegend
      items={items.map((item, index) => ({
        label: item.label,
        color: resolveChartColor(item.color, index),
        value: valueFormat
          ? valueFormat(item.value)
          : progressLabel(item.value, targetTotal),
      }))}
    />
  )
}

/** Segmented donut; with `max` and no legend it becomes a progress ring. */
export function DonutChart({
  items,
  size = 220,
  thickness = 16,
  gap = 4,
  max,
  center,
  showLegend = true,
  inline = false,
  interactive = true,
  animate = true,
  trackColor,
  valueFormat,
  className,
  ariaLabel,
  replayKey,
}: DonutChartProps) {
  const centerPoint = size / 2
  const radius = centerPoint - thickness / 2 - 8
  const circumference = TAU * radius
  const tweened = useTweened(items.map((item) => item.value))
  const total = max ?? (tweened.reduce((sum, value) => sum + value, 0) || 1)
  const targetTotal =
    max ?? (items.reduce((sum, item) => sum + item.value, 0) || 1)
  const starts = prefixSums(tweened)
  const progress = useProgress(1000, 0, replayKey)
  const shownProgress = animate ? progress : 1
  const inset = gap / 2 + thickness / 2
  const label =
    ariaLabel ??
    `Dona segmentada. ${items
      .map((item) => `${item.label} ${progressLabel(item.value, targetTotal)}`)
      .join(", ")}.`
  const segments = (
    <DonutSegments
      items={items}
      tweened={tweened}
      starts={starts}
      total={total}
      center={centerPoint}
      radius={radius}
      circumference={circumference}
      inset={inset}
      gap={gap}
      thickness={thickness}
      progress={shownProgress}
      targetTotal={targetTotal}
      valueFormat={valueFormat}
      interactive={interactive}
    />
  )
  const track = trackColor ? (
    <circle
      cx={centerPoint}
      cy={centerPoint}
      r={radius}
      fill="none"
      stroke={trackColor}
      strokeWidth={thickness}
    />
  ) : null

  if (inline) {
    return (
      <span
        className={cn("relative inline-flex shrink-0", className)}
        style={{ width: size, height: size }}
      >
        <ChartSvg
          viewBox={`0 0 ${size} ${size}`}
          label={label}
          interactive={interactive}
          className="absolute inset-0"
        >
          {track}
          {segments}
        </ChartSvg>
        <DonutCenter center={center} showLegend={false} total={targetTotal} />
      </span>
    )
  }

  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-2", className)}>
      <div className="relative mx-auto" style={{ width: size, height: size }}>
        <ChartSvg
          viewBox={`0 0 ${size} ${size}`}
          label={label}
          interactive={interactive}
          className="absolute inset-0"
        >
          {track}
          {segments}
        </ChartSvg>
        <DonutCenter
          center={center}
          showLegend={showLegend}
          total={targetTotal}
        />
      </div>
      {showLegend ? (
        <DonutLegend
          items={items}
          targetTotal={targetTotal}
          valueFormat={valueFormat}
        />
      ) : null}
    </div>
  )
}
