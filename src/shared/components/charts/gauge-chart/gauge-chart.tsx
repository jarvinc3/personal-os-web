"use client"

import { useState } from "react"

import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import {
  chartColor,
  resolveChartColor,
} from "@/src/shared/components/charts/shared/colors"
import {
  arcPath,
  clamp,
  formatChartValue,
} from "@/src/shared/components/charts/shared/geometry"
import {
  useProgress,
  useTweenValue,
} from "@/src/shared/components/charts/shared/replay"
import { ChartTooltip } from "@/src/shared/components/charts/shared/tooltip"
import type { GaugeChartProps } from "@/src/shared/components/charts/shared/types"

const WIDTH = 260
const HEIGHT = 170
const CENTER_X = 130
const CENTER_Y = 140
const RADIUS = 108
const STROKE = 16

/** Half-circle gauge with optional zones. */
export function GaugeChart({
  value,
  max = 100,
  zones,
  color,
  valueFormat = formatChartValue,
  className,
  ariaLabel,
  replayKey,
}: GaugeChartProps) {
  const [activeZone, setActiveZone] = useState<number | null>(null)
  const progress = useProgress(1400, 0, replayKey)
  const tweenedValue = useTweenValue(value)
  const fraction = clamp(tweenedValue / max)
  const pad = (STROKE / 2 + 3) / RADIUS
  const stroke = color ?? chartColor(2)

  return (
    <ChartSvg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      label={
        ariaLabel ??
        `Medidor. ${valueFormat(value)} de ${valueFormat(max)}. ${zones
          .map((zone) => zone.label)
          .join(", ")}.`
      }
      className={className}
    >
      {zones.map((zone, index) => {
        const before = index === 0 ? 0 : (zones[index - 1]?.to ?? 0)
        const start = Math.PI + (before / max) * Math.PI + pad
        const end = Math.PI + (zone.to / max) * Math.PI - pad
        const zoneColor = resolveChartColor(zone.color, index)
        const isActive = activeZone === index
        return (
          <ChartTooltip
            key={zone.to}
            label={zone.label}
            value={`${valueFormat(zone.to)} de ${valueFormat(max)}`}
          >
            <path
              d={arcPath({
                centerX: CENTER_X,
                centerY: CENTER_Y,
                radius: RADIUS,
                startAngle: start,
                endAngle: end,
              })}
              fill="none"
              stroke={zoneColor}
              strokeWidth={isActive ? STROKE + 4 : STROKE}
              strokeOpacity={isActive ? 0.7 : 0.28}
              strokeLinecap="round"
              tabIndex={0}
              role="img"
              aria-label={`${zone.label}: hasta ${valueFormat(zone.to)} de ${valueFormat(max)}`}
              onPointerEnter={() => setActiveZone(index)}
              onPointerLeave={() => setActiveZone(null)}
            />
          </ChartTooltip>
        )
      })}
      <ChartTooltip
        label="Valor"
        value={`${valueFormat(value)} de ${valueFormat(max)}`}
      >
        <path
          d={arcPath({
            centerX: CENTER_X,
            centerY: CENTER_Y,
            radius: RADIUS,
            startAngle: Math.PI,
            endAngle: Math.PI + Math.max(fraction * progress * Math.PI, 0.001),
          })}
          fill="none"
          stroke={stroke}
          strokeWidth={STROKE}
          strokeLinecap="round"
          tabIndex={0}
          role="img"
          aria-label={`${valueFormat(value)} de ${valueFormat(max)}`}
        />
      </ChartTooltip>
      <text
        x={CENTER_X}
        y={CENTER_Y - 8}
        textAnchor="middle"
        fontSize={36}
        fontWeight={500}
        className="fill-foreground"
      >
        {Math.round(tweenedValue * progress)}
      </text>
    </ChartSvg>
  )
}
