"use client"

import { describeMatrix } from "@/src/shared/components/charts/shared/accessibility"
import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { chartColor } from "@/src/shared/components/charts/shared/colors"
import { clamp } from "@/src/shared/components/charts/shared/geometry"
import {
  useElapsed,
  useTweened,
} from "@/src/shared/components/charts/shared/replay"
import { ChartTooltip } from "@/src/shared/components/charts/shared/tooltip"
import type { HeatmapChartProps } from "@/src/shared/components/charts/shared/types"

const CELL = 26
const GAP = 4
const LABEL_X = 56
const TOP = 22

/** Matrix of intensities. */
export function HeatmapChart({
  rows,
  cols,
  values,
  color,
  valueFormat,
  className,
  ariaLabel,
  replayKey,
}: HeatmapChartProps) {
  const elapsed = useElapsed(replayKey, 900)
  const flat = useTweened(values.flat())
  const width = LABEL_X + cols.length * (CELL + GAP)
  const height = TOP + rows.length * (CELL + GAP)
  const fill = color ?? chartColor(0)

  return (
    <ChartSvg
      viewBox={`0 0 ${width} ${height}`}
      label={
        ariaLabel ??
        describeMatrix({ title: "Mapa de calor", rows, cols, values })
      }
      className={className}
    >
      {cols.map((column, columnIndex) => (
        <text
          key={column}
          x={LABEL_X + columnIndex * (CELL + GAP) + CELL / 2}
          y={TOP - 8}
          textAnchor="middle"
          fontSize={12}
          className="fill-muted-foreground"
        >
          {column}
        </text>
      ))}
      {rows.map((row, rowIndex) => (
        <g key={row}>
          <text
            x={LABEL_X - 8}
            y={TOP + rowIndex * (CELL + GAP) + CELL / 2 + 4}
            textAnchor="end"
            fontSize={12}
            className="fill-muted-foreground"
          >
            {row}
          </text>
          {cols.map((column, columnIndex) => {
            const index = rowIndex * cols.length + columnIndex
            const value = clamp(flat[index] ?? 0)
            const appear = clamp(
              (elapsed - (rowIndex + columnIndex) * 35) / 300
            )
            const formatted = valueFormat
              ? valueFormat(value)
              : `${Math.round(value * 100)}%`
            return (
              <ChartTooltip
                key={column}
                label={`${row}, ${column}`}
                value={formatted}
              >
                <rect
                  x={LABEL_X + columnIndex * (CELL + GAP)}
                  y={TOP + rowIndex * (CELL + GAP)}
                  width={CELL}
                  height={CELL}
                  rx={4}
                  fill={fill}
                  fillOpacity={(0.08 + 0.92 * value) * appear}
                  tabIndex={0}
                  role="img"
                  aria-label={`${row}, ${column}: ${formatted}`}
                />
              </ChartTooltip>
            )
          })}
        </g>
      ))}
    </ChartSvg>
  )
}
