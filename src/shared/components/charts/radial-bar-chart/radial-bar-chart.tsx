"use client"

import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { resolveChartColor } from "@/src/shared/components/charts/shared/colors"
import {
  arcPath,
  formatChartValue,
  prefixSums,
  TAU,
} from "@/src/shared/components/charts/shared/geometry"
import { ChartLegend } from "@/src/shared/components/charts/shared/legend"
import {
  CHART_HOVER_DIMMED_OPACITY,
  CHART_HOVER_TRANSITION_CLASS,
  chartHoverStyle,
  chartItemHover,
  type ChartTooltipContent,
} from "@/src/shared/components/charts/shared/interaction"
import {
  ChartHoverBox,
  useChartHover,
} from "@/src/shared/components/charts/shared/interactive-box"
import { cn } from "@/src/shared/lib/utils"
import {
  useProgress,
  useTweened,
} from "@/src/shared/components/charts/shared/replay"
import type {
  RadialBarChartProps,
  RadialCategory,
} from "@/src/shared/components/charts/shared/types"

const SIZE = 300
const CENTER = SIZE / 2
const START = -Math.PI / 2
const SPAN = TAU * 0.75
const SEGMENT_GAP_PX = 3
/** Row items live above `ROW_BASE`; segments use `row * 10 + column`. */
const ROW_BASE = 1000

function activeRowOf(activeId: number | null): number | null {
  if (activeId === null) {
    return null
  }
  if (activeId >= ROW_BASE) {
    return activeId - ROW_BASE
  }
  return Math.floor(activeId / 10)
}

export function radialBarTooltip({
  categories,
  itemId,
  valueFormat,
}: {
  categories: RadialCategory[]
  itemId: number
  valueFormat: (value: number) => string
}): ChartTooltipContent | null {
  if (itemId >= ROW_BASE) {
    const category = categories[itemId - ROW_BASE]
    if (!category) {
      return null
    }
    return {
      title: category.label,
      rows: category.segments.map((segment, index) => ({
        label: segment.label,
        value: valueFormat(segment.value),
        color: resolveChartColor(segment.color, index),
      })),
    }
  }
  const category = categories[Math.floor(itemId / 10)]
  const segmentIndex = itemId % 10
  const segment = category?.segments[segmentIndex]
  if (!category || !segment) {
    return null
  }
  return {
    title: `${category.label}, ${segment.label}`,
    value: valueFormat(segment.value),
    color: resolveChartColor(segment.color, segmentIndex),
  }
}

type RadialRowProps = {
  category: RadialCategory
  values: number[]
  radius: number
  thickness: number
  max: number
  delay: number
  replayKey: unknown
  valueFormat: (value: number) => string
  dimmed: boolean
  onSelect?: () => void
  animate: boolean
  showLabels: boolean
  rowIndex: number
  activeId: number | null
}

function RadialRow({
  category,
  values,
  radius,
  thickness,
  max,
  delay,
  replayKey,
  valueFormat,
  dimmed,
  onSelect,
  animate,
  showLabels,
  rowIndex,
  activeId,
}: RadialRowProps) {
  const progress = useProgress(1100, delay, replayKey)
  const shownProgress = animate ? progress : 1
  const pad = (thickness / 2 + SEGMENT_GAP_PX / 2) / radius
  const track = arcPath({
    centerX: CENTER,
    centerY: CENTER,
    radius,
    startAngle: START + pad,
    endAngle: START + SPAN - pad,
  })
  const starts = prefixSums(values)
  const activeRow = activeRowOf(activeId)
  const rowHover = chartItemHover(activeRow, rowIndex)
  const groupOpacity =
    dimmed || rowHover.dimmed ? CHART_HOVER_DIMMED_OPACITY : 1

  return (
    <g
      className={cn(CHART_HOVER_TRANSITION_CLASS, onSelect && "cursor-pointer")}
      onClick={onSelect}
      style={{ opacity: groupOpacity }}
    >
      <path
        data-chart-item={ROW_BASE + rowIndex}
        d={track}
        fill="none"
        stroke="currentColor"
        className="text-border"
        strokeOpacity={0.25}
        strokeWidth={thickness}
        strokeLinecap="round"
        tabIndex={0}
        role="img"
        aria-label={`${category.label}: ${category.segments
          .map(
            (segment, index) =>
              `${segment.label} ${valueFormat(values[index] ?? 0)}`
          )
          .join(", ")}`}
      />
      {category.segments.map((segment, index) => {
        const before = starts[index] ?? 0
        const after = before + (values[index] ?? 0)
        const start = START + (before / max) * SPAN * shownProgress + pad
        const end = START + (after / max) * SPAN * shownProgress - pad
        const color = resolveChartColor(segment.color, index)
        if (end <= start) {
          return null
        }
        const active =
          activeId === rowIndex * 10 + index || activeId === ROW_BASE + rowIndex
        return (
          <path
            key={segment.label}
            data-chart-item={rowIndex * 10 + index}
            d={arcPath({
              centerX: CENTER,
              centerY: CENTER,
              radius,
              startAngle: start,
              endAngle: end,
            })}
            fill="none"
            stroke={color}
            strokeWidth={active ? thickness + 3 : thickness}
            strokeLinecap="round"
            strokeOpacity={segment.opacity ?? 1}
            tabIndex={0}
            role="img"
            aria-label={`${segment.label}: ${valueFormat(values[index] ?? 0)}`}
            className={CHART_HOVER_TRANSITION_CLASS}
            style={chartHoverStyle({
              hover: chartItemHover(activeId, rowIndex * 10 + index),
            })}
          />
        )
      })}
      {showLabels ? (
        <text
          x={CENTER - 10}
          y={CENTER - radius + 4}
          textAnchor="end"
          fontSize={12}
          className="fill-muted-foreground"
        >
          {category.label}
        </text>
      ) : null}
    </g>
  )
}

/** Concentric rows of arcs, one row per category. */
export function RadialBarChart({
  categories,
  legend,
  max,
  thickness = 14,
  gap = 8,
  activeKey,
  onSelect,
  center,
  centerClassName = "w-1/2",
  animate = true,
  showLabels = true,
  valueFormat = formatChartValue,
  className,
  ariaLabel,
  replayKey,
}: RadialBarChartProps) {
  const outerRadius = CENTER - thickness / 2 - 6
  const flat = useTweened(
    categories.flatMap((category) =>
      category.segments.map((segment) => segment.value)
    )
  )
  const offsets = prefixSums(
    categories.map((category) => category.segments.length)
  )
  const ariaValues = categories.map((category) => ({
    label: category.label,
    value: category.segments.reduce((sum, segment) => sum + segment.value, 0),
  }))
  const hover = useChartHover({
    contentAt: (itemId) =>
      radialBarTooltip({ categories, itemId, valueFormat }),
  })

  return (
    <div className={cn("relative", className)}>
      <ChartHoverBox hover={hover}>
        <ChartSvg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          label={
            ariaLabel ??
            `Barras radiales. ${ariaValues.map((item) => `${item.label} ${formatChartValue(item.value)}`).join(", ")}.`
          }
        >
          {categories.map((category, index) => {
            const values = flat.slice(
              offsets[index],
              offsets[index]! + category.segments.length
            )
            const radius = outerRadius - index * (thickness + gap)
            return (
              <RadialRow
                key={category.label}
                category={category}
                values={values}
                radius={radius}
                thickness={thickness}
                max={max}
                delay={index * 140}
                replayKey={replayKey}
                valueFormat={valueFormat}
                dimmed={
                  Boolean(activeKey) &&
                  activeKey !== (category.key ?? category.label)
                }
                animate={animate}
                showLabels={showLabels}
                rowIndex={index}
                activeId={hover.active}
                onSelect={
                  onSelect
                    ? () => onSelect(category.key ?? category.label)
                    : undefined
                }
              />
            )
          })}
        </ChartSvg>
      </ChartHoverBox>
      {center ? (
        <span
          className={cn(
            "pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center",
            centerClassName
          )}
        >
          {center}
        </span>
      ) : null}
      <ChartLegend
        items={legend.map((item, index) => ({
          label: item.label,
          color: resolveChartColor(item.color, index),
        }))}
      />
    </div>
  )
}
