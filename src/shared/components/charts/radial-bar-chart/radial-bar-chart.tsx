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
import { cn } from "@/src/shared/lib/utils"
import {
  useProgress,
  useTweened,
} from "@/src/shared/components/charts/shared/replay"
import { ChartTooltip } from "@/src/shared/components/charts/shared/tooltip"
import type {
  RadialBarChartProps,
  RadialCategory,
} from "@/src/shared/components/charts/shared/types"

const SIZE = 300
const CENTER = SIZE / 2
const START = -Math.PI / 2
const SPAN = TAU * 0.75
const SEGMENT_GAP_PX = 3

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
  const rows = category.segments.map((segment, index) => ({
    label: segment.label,
    value: `${valueFormat(values[index] ?? 0)}`,
    color: resolveChartColor(segment.color, index),
  }))

  return (
    <g
      className={onSelect ? "cursor-pointer" : undefined}
      onClick={onSelect}
      style={{ opacity: dimmed ? 0.45 : 1 }}
    >
      <ChartTooltip label={category.label} rows={rows}>
        <path
          d={track}
          fill="none"
          stroke="currentColor"
          className="text-border"
          strokeOpacity={0.25}
          strokeWidth={thickness}
          strokeLinecap="round"
          tabIndex={0}
          role="img"
          aria-label={`${category.label}: ${rows
            .map((row) => `${row.label} ${row.value}`)
            .join(", ")}`}
        />
      </ChartTooltip>
      {category.segments.map((segment, index) => {
        const before = starts[index] ?? 0
        const after = before + (values[index] ?? 0)
        const start = START + (before / max) * SPAN * shownProgress + pad
        const end = START + (after / max) * SPAN * shownProgress - pad
        const color = resolveChartColor(segment.color, index)
        if (end <= start) {
          return null
        }
        return (
          <ChartTooltip
            key={segment.label}
            label={`${category.label}, ${segment.label}`}
            value={`${valueFormat(values[index] ?? 0)}`}
          >
            <path
              d={arcPath({
                centerX: CENTER,
                centerY: CENTER,
                radius,
                startAngle: start,
                endAngle: end,
              })}
              fill="none"
              stroke={color}
              strokeWidth={thickness}
              strokeLinecap="round"
              strokeOpacity={segment.opacity ?? 1}
              tabIndex={0}
              role="img"
              aria-label={`${segment.label}: ${valueFormat(values[index] ?? 0)}`}
            />
          </ChartTooltip>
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

  return (
    <div className={cn("relative", className)}>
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
              onSelect={
                onSelect
                  ? () => onSelect(category.key ?? category.label)
                  : undefined
              }
            />
          )
        })}
      </ChartSvg>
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
