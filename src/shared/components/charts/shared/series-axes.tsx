import type { SeriesLayout } from "@/src/shared/components/charts/shared/series-geometry"

const GRID_FRACTIONS = [0.25, 0.5, 0.75, 1] as const
const DEFAULT_Y_TICKS = 4

type SeriesAxesProps = {
  labels: string[]
  layout: SeriesLayout
  height: number
  showGrid: boolean
  showLabels: boolean
  showYAxis: boolean
  yAxisFormatter: (value: number) => string
  xTickEvery: number
}

/** Grid, X labels and optional Y axis for the line and area charts. */
export function SeriesAxes({
  labels,
  layout,
  height,
  showGrid,
  showLabels,
  showYAxis,
  yAxisFormatter,
  xTickEvery,
}: SeriesAxesProps) {
  const axisTop =
    layout.maxValue === layout.minValue
      ? layout.maxValue
      : layout.maxValue / 1.1
  const top = layout.minValue === 0 ? axisTop : layout.maxValue
  const ticks = Array.from({ length: DEFAULT_Y_TICKS + 1 }, (_, index) => {
    return layout.minValue + ((top - layout.minValue) * index) / DEFAULT_Y_TICKS
  })

  return (
    <>
      {showGrid
        ? GRID_FRACTIONS.map((fraction) => {
            const y = layout.yAt(
              layout.minValue + (top - layout.minValue) * fraction
            )
            return (
              <line
                key={fraction}
                x1={layout.x0}
                x2={layout.x1}
                y1={y}
                y2={y}
                className="stroke-border"
              />
            )
          })
        : null}
      {showYAxis
        ? ticks.map((tick) => (
            <text
              key={tick}
              x={layout.x0 - 6}
              y={layout.yAt(tick) + 4}
              textAnchor="end"
              fontSize={12}
              className="fill-muted-foreground"
            >
              {yAxisFormatter(tick)}
            </text>
          ))
        : null}
      {showLabels
        ? labels.map((label, index) => {
            if (index % xTickEvery !== 0 && index !== labels.length - 1) {
              return null
            }
            return (
              <text
                key={`${label}-${index}`}
                x={layout.xAt(index)}
                y={height - 6}
                textAnchor="middle"
                fontSize={12}
                className="fill-muted-foreground"
              >
                {label}
              </text>
            )
          })
        : null}
    </>
  )
}
