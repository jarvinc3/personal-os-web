"use client"

import { describeChart } from "@/src/shared/components/charts/shared/accessibility"
import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { chartColor } from "@/src/shared/components/charts/shared/colors"
import {
  clamp,
  pointsAttribute,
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
import type { RadarChartProps } from "@/src/shared/components/charts/shared/types"

const RING_FRACTIONS = [0.25, 0.5, 0.75, 1] as const

function RadarAxes({
  axes,
  center,
  radius,
  angleAt,
}: {
  axes: string[]
  center: number
  radius: number
  angleAt: (index: number) => number
}) {
  return (
    <>
      {RING_FRACTIONS.map((fraction) => (
        <polygon
          key={fraction}
          points={pointsAttribute(
            axes.map((_, index) =>
              polar({
                radius: radius * fraction,
                angle: angleAt(index),
                centerX: center,
                centerY: center,
              })
            )
          )}
          fill="none"
          strokeWidth={0.5}
          className="stroke-border"
        />
      ))}
      {axes.map((axis, index) => {
        const [axisX, axisY] = polar({
          radius,
          angle: angleAt(index),
          centerX: center,
          centerY: center,
        })
        const [labelX, labelY] = polar({
          radius: radius + 14,
          angle: angleAt(index),
          centerX: center,
          centerY: center,
        })
        return (
          <g key={axis}>
            <line
              x1={center}
              y1={center}
              x2={axisX}
              y2={axisY}
              strokeWidth={0.5}
              className="stroke-border"
            />
            <text
              x={labelX}
              y={labelY + 4}
              textAnchor={textAnchorFor(Math.cos(angleAt(index)))}
              fontSize={12}
              className="fill-muted-foreground"
            >
              {axis}
            </text>
          </g>
        )
      })}
    </>
  )
}

function RadarHits({
  axes,
  values,
  center,
  radius,
  angleAt,
  valueFormat,
  activeId,
  color,
}: {
  axes: string[]
  values: number[]
  center: number
  radius: number
  angleAt: (index: number) => number
  valueFormat?: (value: number) => string
  activeId: number | null
  color: string
}) {
  return axes.map((axis, index) => {
    const value = values[index] ?? 0
    const hover = chartItemHover(activeId, index)
    return (
      <path
        key={`hit-${axis}`}
        data-chart-item={index}
        d={sectorPath({
          centerX: center,
          centerY: center,
          innerRadius: 0,
          outerRadius: radius + 10,
          startAngle: angleAt(index) - Math.PI / Math.max(axes.length, 1),
          endAngle: angleAt(index) + Math.PI / Math.max(axes.length, 1),
        })}
        fill={color}
        fillOpacity={hover.active ? 0.12 : 0}
        tabIndex={0}
        role="img"
        aria-label={`${axis}: ${valueFormat ? valueFormat(value) : Math.round(value)}`}
        className={CHART_HOVER_TRANSITION_CLASS}
        style={chartHoverStyle({ hover })}
      />
    )
  })
}

/** Polygon over one axis per value. */
export function RadarChart({
  axes,
  values,
  max = 100,
  size = 360,
  color,
  valueFormat,
  className,
  ariaLabel,
  replayKey,
}: RadarChartProps) {
  const center = size / 2
  const radius = center - 84
  const axisCount = Math.max(axes.length, 1)
  const angleAt = (index: number) => TOP_ANGLE + (index * TAU) / axisCount
  const tweened = useTweened(values.map((value) => clamp(value / max)))
  const progress = useProgress(900, 0, replayKey)
  const shown = tweened.map((value) => value * progress)
  const stroke = color ?? chartColor(1)
  const items = axes.map((axis, index) => ({
    label: axis,
    value: values[index] ?? 0,
  }))
  const hover = useChartHover({
    contentAt: (itemId) => {
      const axis = axes[itemId]
      if (axis === undefined) {
        return null
      }
      const value = values[itemId] ?? 0
      return {
        title: axis,
        value: valueFormat ? valueFormat(value) : `${Math.round(value)}`,
        color: stroke,
      } satisfies ChartTooltipContent
    },
  })

  return (
    <ChartHoverBox hover={hover}>
      <ChartSvg
        viewBox={`0 0 ${size} ${size}`}
        label={ariaLabel ?? describeChart("Gráfica de radar", items)}
        className={className}
      >
        <RadarAxes
          axes={axes}
          center={center}
          radius={radius}
          angleAt={angleAt}
        />
        <polygon
          points={pointsAttribute(
            shown.map((value, index) =>
              polar({
                radius: radius * value,
                angle: angleAt(index),
                centerX: center,
                centerY: center,
              })
            )
          )}
          fill={stroke}
          fillOpacity={0.25}
          stroke={stroke}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {shown.map((value, index) => {
          const [pointX, pointY] = polar({
            radius: radius * value,
            angle: angleAt(index),
            centerX: center,
            centerY: center,
          })
          return (
            <circle
              key={axes[index]}
              cx={pointX}
              cy={pointY}
              r={hover.active === index ? 7 : 4}
              fill={stroke}
              className={CHART_HOVER_TRANSITION_CLASS}
            />
          )
        })}
        <RadarHits
          axes={axes}
          values={values}
          center={center}
          radius={radius}
          angleAt={angleAt}
          valueFormat={valueFormat}
          activeId={hover.active}
          color={stroke}
        />
      </ChartSvg>
    </ChartHoverBox>
  )
}
