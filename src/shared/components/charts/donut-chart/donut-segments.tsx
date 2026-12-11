"use client"

import type { KeyboardEvent, ReactElement } from "react"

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
  selected: boolean
  targetTotal: number
  interactive: boolean
  onSelect?: () => void
}

function segmentRole(
  interactive: boolean,
  selectable: boolean
): "button" | "img" | undefined {
  if (!interactive) {
    return undefined
  }
  return selectable ? "button" : "img"
}

function selectOnActivationKey(
  event: KeyboardEvent<SVGCircleElement>,
  onSelect: (() => void) | undefined
): void {
  if (!onSelect) {
    return
  }
  if (event.key !== "Enter" && event.key !== " ") {
    return
  }
  event.preventDefault()
  onSelect()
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
  selected,
  targetTotal,
  interactive,
  onSelect,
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
      role={segmentRole(interactive, onSelect !== undefined)}
      aria-pressed={onSelect ? selected : undefined}
      aria-hidden={interactive ? undefined : true}
      aria-label={interactive ? `${item.label}: ${percent}` : undefined}
      onClick={onSelect}
      onKeyDown={(event) => selectOnActivationKey(event, onSelect)}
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
  selectedIndex?: number | null
  onSelect?: (index: number) => void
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
  selectedIndex,
  onSelect,
}: DonutSegmentsProps): ReactElement[] {
  const selected = selectedIndex ?? null
  const emphasisIndex = hoveredIndex ?? selected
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
        hover={chartItemHover(emphasisIndex, index)}
        selected={selected === index}
        targetTotal={targetTotal}
        interactive={interactive}
        onSelect={interactive && onSelect ? () => onSelect(index) : undefined}
      />
    )
  })
}
