"use client"

import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { chartColor } from "@/src/shared/components/charts/shared/colors"
import { clamp } from "@/src/shared/components/charts/shared/geometry"
import {
  useElapsed,
  useTweenValue,
} from "@/src/shared/components/charts/shared/replay"
import { ChartTooltip } from "@/src/shared/components/charts/shared/tooltip"
import type { WaffleChartProps } from "@/src/shared/components/charts/shared/types"

/** Grid of cells that fill in proportion to the value. */
export function WaffleChart({
  filled,
  total = 100,
  cols = 10,
  color,
  size = 280,
  className,
  ariaLabel,
  replayKey,
}: WaffleChartProps) {
  const elapsed = useElapsed(replayKey, 1500)
  const tweened = useTweenValue(filled)
  const step = size / cols
  const cellSize = step * 0.78
  const offset = (step - cellSize) / 2
  const fill = color ?? chartColor(2)

  return (
    <ChartSvg
      viewBox={`0 0 ${size} ${size}`}
      label={
        ariaLabel ??
        `${Math.round(filled)} de ${total} completados. ${filled} celdas llenas.`
      }
      className={className}
    >
      {Array.from({ length: total }, (_, index) => {
        const fillAmount = clamp(tweened - index)
        const appear = clamp((elapsed - index * 12) / 250)
        const column = index % cols
        const row = Math.floor(index / cols)
        const cellX = column * step + offset
        const cellY = row * step + offset

        return (
          <ChartTooltip
            key={index}
            label={`Celda ${index + 1}`}
            value={fillAmount >= 0.5 ? "completada" : "pendiente"}
          >
            <g
              tabIndex={0}
              role="img"
              aria-label={`Celda ${index + 1}: ${fillAmount >= 0.5 ? "completada" : "pendiente"}`}
              opacity={appear}
            >
              <rect
                x={cellX}
                y={cellY}
                width={cellSize}
                height={cellSize}
                rx={4}
                fill="var(--border)"
                fillOpacity={0.25}
              />
              <rect
                x={cellX}
                y={cellY}
                width={cellSize}
                height={cellSize}
                rx={4}
                fill={fill}
                fillOpacity={fillAmount}
              />
            </g>
          </ChartTooltip>
        )
      })}
    </ChartSvg>
  )
}
