"use client"

import type { ReactElement } from "react"

import { progressLabel } from "@/src/shared/components/charts/shared/accessibility"
import { resolveChartColor } from "@/src/shared/components/charts/shared/colors"
import {
  CHART_HOVER_TRANSITION_CLASS,
  chartHoverStyle,
  chartItemHover,
  type ChartItemHover,
} from "@/src/shared/components/charts/shared/interaction"
import { useProgress } from "@/src/shared/components/charts/shared/replay"
import type { ChartDatum } from "@/src/shared/components/charts/shared/types"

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
  animate: boolean
  replayKey: unknown
  hover: ChartItemHover
  targetTotal: number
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
  animate,
  replayKey,
  hover,
  targetTotal,
  interactive,
}: DonutSegmentProps): ReactElement {
  const progress = useProgress(1000, index * 120, replayKey)
  const shownProgress = animate ? progress : 1
  const percent = progressLabel(item.value, targetTotal)
  const dash = Math.max(length * shownProgress - gap - thickness, 0)

  return (
    <circle
      data-chart-item={interactive ? index : undefined}
      cx={center}
      cy={center}
      r={radius}
      fill="none"
      stroke={resolveChartColor(item.color, index)}
      strokeWidth={interactive && hover.active ? thickness + 4 : thickness}
      strokeLinecap="round"
      strokeDasharray={`${dash} ${circumference}`}
      strokeDashoffset={-(start + inset)}
      transform={`rotate(-90 ${center} ${center})`}
      tabIndex={interactive ? 0 : undefined}
      role={interactive ? "img" : undefined}
      aria-hidden={interactive ? undefined : true}
      aria-label={interactive ? `${item.label}: ${percent}` : undefined}
      className={interactive ? CHART_HOVER_TRANSITION_CLASS : undefined}
      style={interactive ? chartHoverStyle({ hover }) : undefined}
    />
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
  animate: boolean
  replayKey: unknown
  hoveredIndex: number | null
  targetTotal: number
  interactive: boolean
}

export function DonutSegments({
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
  animate,
  replayKey,
  hoveredIndex,
  targetTotal,
  interactive,
}: DonutSegmentsProps): ReactElement[] {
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
        animate={animate}
        replayKey={replayKey}
        hover={chartItemHover(hoveredIndex, index)}
        targetTotal={targetTotal}
        interactive={interactive}
      />
    )
  })
}
