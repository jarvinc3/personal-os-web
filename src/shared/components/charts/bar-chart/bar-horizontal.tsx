"use client"

import { ChartTooltip } from "@/src/shared/components/charts/shared/tooltip"
import type { BarDatum } from "@/src/shared/components/charts/shared/types"

import {
  BAR_LABEL_WIDTH,
  BAR_ROW_HEIGHT,
  BAR_WIDTH,
  tooltipRows,
  type BarColors,
} from "./bar-parts"

type HorizontalBarsProps = {
  items: BarDatum[]
  values: number[]
  colors: readonly BarColors[]
  showValues: boolean
  valueGutter: number
  valueFormat: (value: number) => string
  unit: string
  seriesLabels: readonly [string, string]
}

export function HorizontalBars({
  items,
  values,
  colors,
  showValues,
  valueGutter,
  valueFormat,
  unit,
  seriesLabels,
}: HorizontalBarsProps) {
  const valueSpace = showValues ? valueGutter : 0
  const startX = BAR_LABEL_WIDTH + 8
  const endX = BAR_WIDTH - 6 - valueSpace
  const maxValue = Math.max(
    1,
    ...items.map((datum) => datum.value + (datum.extra ?? 0))
  )
  const scale = (endX - startX) / maxValue

  return items.map((datum, index) => {
    const baseValue = values[index * 2] ?? 0
    const capValue = values[index * 2 + 1] ?? 0
    const baseWidth = Math.max(baseValue * scale, 0)
    const capWidth = Math.max(capValue * scale, 0)
    const rowY = index * BAR_ROW_HEIGHT
    const barY = rowY + (BAR_ROW_HEIGHT - 16) / 2
    const color = colors[index]!
    const rows = tooltipRows({
      datum,
      baseColor: color.base,
      capColor: color.cap,
      seriesLabels,
      unit,
      valueFormat,
      baseValue: datum.value,
      capValue: datum.extra ?? 0,
    })
    const total = datum.value + (datum.extra ?? 0)

    return (
      <ChartTooltip key={datum.label} label={datum.label} rows={rows}>
        <g
          tabIndex={0}
          role="img"
          aria-label={`${datum.label}: ${valueFormat(total)}${unit}`}
        >
          <rect
            x={0}
            y={rowY}
            width={BAR_WIDTH}
            height={BAR_ROW_HEIGHT}
            fill="transparent"
          />
          <text
            x={BAR_LABEL_WIDTH}
            y={rowY + BAR_ROW_HEIGHT / 2 + 4}
            textAnchor="end"
            fontSize={12}
            className="fill-muted-foreground"
          >
            {datum.label}
          </text>
          <rect
            x={startX}
            y={barY}
            width={baseWidth}
            height={16}
            rx={7}
            fill={color.base}
          />
          {datum.extra !== undefined ? (
            <rect
              x={startX + baseWidth + 3}
              y={barY}
              width={capWidth}
              height={16}
              rx={7}
              fill={color.cap}
            />
          ) : null}
          {showValues ? (
            <text
              x={BAR_WIDTH - 2}
              y={rowY + BAR_ROW_HEIGHT / 2 + 4}
              textAnchor="end"
              fontSize={12}
              className="fill-muted-foreground"
            >
              {valueFormat(total)}
              {unit}
            </text>
          ) : null}
        </g>
      </ChartTooltip>
    )
  })
}
