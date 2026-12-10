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
  useProgress,
  useTweened,
} from "@/src/shared/components/charts/shared/replay"
import { ChartTooltip } from "@/src/shared/components/charts/shared/tooltip"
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
              polar(radius * fraction, angleAt(index), center, center)
            )
          )}
          fill="none"
          strokeWidth={0.5}
          className="stroke-border"
        />
      ))}
      {axes.map((axis, index) => {
        const [axisX, axisY] = polar(radius, angleAt(index), center, center)
        const [labelX, labelY] = polar(
          radius + 14,
          angleAt(index),
          center,
          center
        )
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
}: {
  axes: string[]
  values: number[]
  center: number
  radius: number
  angleAt: (index: number) => number
  valueFormat?: (value: number) => string
}) {
  return axes.map((axis, index) => {
    const value = values[index] ?? 0
    return (
      <ChartTooltip
        key={`hit-${axis}`}
        label={axis}
        value={valueFormat ? valueFormat(value) : `${Math.round(value)}`}
      >
        <path
          d={sectorPath(
            center,
            center,
            0,
            radius + 10,
            angleAt(index) - Math.PI / Math.max(axes.length, 1),
            angleAt(index) + Math.PI / Math.max(axes.length, 1)
          )}
          fill="transparent"
          tabIndex={0}
          role="img"
          aria-label={`${axis}: ${Math.round(value)}`}
        />
      </ChartTooltip>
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

  return (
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
            polar(radius * value, angleAt(index), center, center)
          )
        )}
        fill={stroke}
        fillOpacity={0.25}
        stroke={stroke}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {shown.map((value, index) => {
        const [pointX, pointY] = polar(
          radius * value,
          angleAt(index),
          center,
          center
        )
        return (
          <circle
            key={axes[index]}
            cx={pointX}
            cy={pointY}
            r={4}
            fill={stroke}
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
      />
    </ChartSvg>
  )
}
