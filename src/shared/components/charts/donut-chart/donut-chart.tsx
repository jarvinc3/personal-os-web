"use client"

import type { ReactNode } from "react"

import { progressLabel } from "@/src/shared/components/charts/shared/accessibility"
import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { resolveChartColor } from "@/src/shared/components/charts/shared/colors"
import { TAU } from "@/src/shared/components/charts/shared/geometry"
import {
  ChartHoverBox,
  useChartHover,
} from "@/src/shared/components/charts/shared/interactive-box"
import { ChartLegend } from "@/src/shared/components/charts/shared/legend"
import { useTweened } from "@/src/shared/components/charts/shared/replay"
import type {
  ChartDatum,
  DonutChartProps,
} from "@/src/shared/components/charts/shared/types"
import { cn } from "@/src/shared/lib/utils"

import { donutLabel, donutTooltip, donutTotals } from "./donut-model"
import { DonutSegments } from "./donut-segments"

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
  selectedIndex,
  onSelect,
  className,
  ariaLabel,
  replayKey,
}: DonutChartProps) {
  const centerPoint = size / 2
  const radius = centerPoint - thickness / 2 - 8
  const circumference = TAU * radius
  const tweened = useTweened(items.map((item) => item.value))
  const { total, targetTotal, starts } = donutTotals(items, tweened, max)
  const inset = gap / 2 + thickness / 2
  const label = donutLabel(items, targetTotal, ariaLabel)
  const hover = useChartHover({
    contentAt: (itemId) =>
      donutTooltip({ items, itemId, targetTotal, valueFormat }),
  })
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
      animate={animate}
      replayKey={replayKey}
      hoveredIndex={hover.active}
      targetTotal={targetTotal}
      interactive={interactive}
      selectedIndex={selectedIndex}
      onSelect={onSelect}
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
  const chart = (
    <ChartSvg
      viewBox={`0 0 ${size} ${size}`}
      label={label}
      interactive={interactive}
      className="absolute inset-0"
    >
      {track}
      {segments}
    </ChartSvg>
  )

  if (inline) {
    return (
      <span
        className={cn("relative inline-flex shrink-0", className)}
        style={{ width: size, height: size }}
      >
        {chart}
        <DonutCenter center={center} showLegend={false} total={targetTotal} />
      </span>
    )
  }

  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-2", className)}>
      <div className="relative mx-auto" style={{ width: size, height: size }}>
        {interactive ? (
          <ChartHoverBox hover={hover}>{chart}</ChartHoverBox>
        ) : (
          chart
        )}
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
