"use client"

import { describeChart } from "@/src/shared/components/charts/shared/accessibility"
import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { resolveChartColor } from "@/src/shared/components/charts/shared/colors"
import {
  clamp,
  polar,
  sectorPath,
  TAU,
  textAnchorFor,
  TOP_ANGLE,
} from "@/src/shared/components/charts/shared/geometry"
import {
  CHART_HOVER_TRANSITION_CLASS,
  chartHoverStyle,
  chartItemHover,
  type ChartItemHover,
  type ChartTooltipContent,
} from "@/src/shared/components/charts/shared/interaction"
import {
  ChartHoverBox,
  useChartHover,
} from "@/src/shared/components/charts/shared/interactive-box"
import {
  useProgress,
  useTweened,
} from "@/src/shared/components/charts/shared/replay"
import type {
  ChartDatum,
  RoseChartProps,
} from "@/src/shared/components/charts/shared/types"

const INNER_RADIUS = 22

type RoseWedgeProps = {
  datum: ChartDatum
  index: number
  center: number
  outerRadius: number
  startAngle: number
  endAngle: number
  value: number
  max: number
  replayKey: unknown
  hover: ChartItemHover
  itemId: number
}

function RoseWedge({
  datum,
  index,
  center,
  outerRadius,
  startAngle,
  endAngle,
  value,
  max,
  replayKey,
  hover,
  itemId,
}: RoseWedgeProps) {
  const progress = useProgress(900, index * 90, replayKey)
  const radius =
    INNER_RADIUS + (outerRadius - INNER_RADIUS) * Math.sqrt(clamp(value / max))
  const color = resolveChartColor(datum.color, index)

  return (
    <g
      data-chart-item={itemId}
      tabIndex={0}
      role="img"
      aria-label={`${datum.label}: ${Math.round(value)}`}
      className={CHART_HOVER_TRANSITION_CLASS}
      style={chartHoverStyle({ hover, scale: 1.06 })}
    >
      <path
        d={sectorPath({
          centerX: center,
          centerY: center,
          innerRadius: INNER_RADIUS,
          outerRadius,
          startAngle,
          endAngle,
        })}
        fill="transparent"
      />
      <path
        d={sectorPath({
          centerX: center,
          centerY: center,
          innerRadius: INNER_RADIUS,
          outerRadius: INNER_RADIUS + (radius - INNER_RADIUS) * progress,
          startAngle,
          endAngle,
        })}
        fill={color}
        fillOpacity={0.9}
      />
    </g>
  )
}

/** Polar rose: same angle per category, radius by value. */
export function RoseChart({
  items,
  size = 360,
  max = 100,
  className,
  ariaLabel,
  replayKey,
}: RoseChartProps) {
  const center = size / 2
  const outerRadius = center - 84
  const slice = TAU / Math.max(items.length, 1)
  const tweened = useTweened(items.map((item) => item.value))
  const hover = useChartHover({
    contentAt: (itemId) => {
      const datum = items[itemId]
      if (!datum) {
        return null
      }
      return {
        title: datum.label,
        value: `${Math.round(tweened[itemId] ?? datum.value)}`,
        color: resolveChartColor(datum.color, itemId),
      } satisfies ChartTooltipContent
    },
  })

  return (
    <ChartHoverBox hover={hover}>
      <ChartSvg
        viewBox={`0 0 ${size} ${size}`}
        label={ariaLabel ?? describeChart("Rosa polar", items)}
        className={className}
      >
        {[0.25, 0.5, 0.75, 1].map((fraction) => {
          const radius =
            INNER_RADIUS + (outerRadius - INNER_RADIUS) * Math.sqrt(fraction)
          return (
            <circle
              key={fraction}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              strokeDasharray="2 3"
              strokeWidth={0.5}
              className="stroke-border"
            />
          )
        })}
        {items.map((datum, index) => {
          const start = TOP_ANGLE + index * slice + 0.03
          const end = start + slice - 0.06
          const [labelX, labelY] = polar({
            radius: outerRadius + 14,
            angle: start + slice / 2 - 0.03,
            centerX: center,
            centerY: center,
          })
          return (
            <g key={datum.label}>
              <RoseWedge
                datum={datum}
                index={index}
                center={center}
                outerRadius={outerRadius}
                startAngle={start}
                endAngle={end}
                value={tweened[index] ?? 0}
                max={max}
                replayKey={replayKey}
                hover={chartItemHover(hover.active, index)}
                itemId={index}
              />
              <text
                x={labelX}
                y={labelY + 4}
                textAnchor={textAnchorFor(Math.cos(start + slice / 2 - 0.03))}
                fontSize={12}
                className="fill-muted-foreground"
              >
                {datum.label}
              </text>
            </g>
          )
        })}
      </ChartSvg>
    </ChartHoverBox>
  )
}
