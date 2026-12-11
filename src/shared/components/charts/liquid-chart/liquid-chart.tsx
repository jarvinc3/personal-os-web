"use client"

import { useId } from "react"

import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { chartColor } from "@/src/shared/components/charts/shared/colors"
import { clamp } from "@/src/shared/components/charts/shared/geometry"
import {
  CHART_HOVER_TRANSITION_CLASS,
  chartHoverStyle,
  chartItemHover,
} from "@/src/shared/components/charts/shared/interaction"
import {
  ChartHoverBox,
  useChartHover,
} from "@/src/shared/components/charts/shared/interactive-box"
import {
  useClock,
  useProgress,
  useTweenValue,
} from "@/src/shared/components/charts/shared/replay"
import type { LiquidChartProps } from "@/src/shared/components/charts/shared/types"

function wavePath({
  size,
  levelY,
  phase,
  amplitude,
}: {
  size: number
  levelY: number
  phase: number
  amplitude: number
}): string {
  let path = `M0 ${levelY}`
  for (let pointX = 0; pointX <= size; pointX += 4) {
    const pointY = levelY + amplitude * Math.sin(pointX * 0.05 + phase)
    path += `L${pointX} ${pointY.toFixed(1)}`
  }
  return `${path}L${size} ${size}L0 ${size}Z`
}

/** Liquid fill with the percentage always legible over water and air. */
export function LiquidChart({
  value,
  color,
  size = 200,
  className,
  ariaLabel,
  replayKey,
}: LiquidChartProps) {
  const id = useId().replace(/:/g, "")
  const fill = useProgress(1600, 0, replayKey)
  const tweened = useTweenValue(value)
  const clock = useClock()
  const center = size / 2
  const level = clamp(tweened / 100) * fill
  const levelY = size * 0.95 - level * size * 0.9
  const phase = clock / 500
  const water = wavePath({ size, levelY, phase, amplitude: 5 })
  const surface = wavePath({
    size,
    levelY: levelY + 4,
    phase: phase + 2,
    amplitude: 5,
  })
  const label = `${Math.round(tweened * fill)}%`
  const textProps = {
    x: center,
    y: center + 8,
    textAnchor: "middle" as const,
    fontSize: 26,
    fontWeight: 500,
  }
  const stroke = color ?? chartColor(0)
  const hover = useChartHover({
    contentAt: () => ({
      title: "Nivel",
      value: `${Math.round(tweened)}%`,
      color: stroke,
    }),
  })
  const itemHover = chartItemHover(hover.active, 0)

  return (
    <div className={className}>
      <ChartHoverBox hover={hover}>
        <div
          data-chart-item={0}
          tabIndex={0}
          role="img"
          aria-label={
            ariaLabel ?? `Nivel de líquido en ${Math.round(tweened)}%`
          }
          className={CHART_HOVER_TRANSITION_CLASS}
          style={chartHoverStyle({ hover: itemHover, scale: 1.04 })}
        >
          <ChartSvg
            viewBox={`0 0 ${size} ${size}`}
            label={`Nivel de líquido en ${Math.round(tweened)}%`}
            interactive={false}
          >
            <defs>
              <clipPath id={id}>
                <circle cx={center} cy={center} r={center - 6} />
              </clipPath>
              <mask
                id={`${id}-water`}
                maskUnits="userSpaceOnUse"
                x={0}
                y={0}
                width={size}
                height={size}
              >
                <rect width={size} height={size} fill="#000" />
                <path d={water} fill="#fff" />
              </mask>
              <mask
                id={`${id}-air`}
                maskUnits="userSpaceOnUse"
                x={0}
                y={0}
                width={size}
                height={size}
              >
                <rect width={size} height={size} fill="#fff" />
                <path d={water} fill="#000" />
              </mask>
            </defs>
            <circle
              cx={center}
              cy={center}
              r={center - 6}
              fill="none"
              stroke={stroke}
              strokeWidth={3}
            />
            <g clipPath={`url(#${id})`}>
              <rect
                width={size}
                height={size}
                fill={stroke}
                fillOpacity={0.08}
              />
              <path d={surface} fill={stroke} fillOpacity={0.5} />
              <path d={water} fill={stroke} />
            </g>
            <text {...textProps} fill="#ffffff" mask={`url(#${id}-water)`}>
              {label}
            </text>
            <text
              {...textProps}
              className="fill-foreground"
              mask={`url(#${id}-air)`}
            >
              {label}
            </text>
          </ChartSvg>
        </div>
      </ChartHoverBox>
    </div>
  )
}
