import { chartMax, roundCoordinate } from "./geometry"
import type { ChartSeries } from "./types"

type SeriesLayoutInput = {
  labels: readonly string[]
  series: readonly ChartSeries[]
  stacked: boolean
  width: number
  height: number
  top?: number
  bottom?: number
  headroom?: number
  paddingX?: number
}

export type SeriesLayout = {
  x0: number
  x1: number
  top: number
  bottom: number
  maxValue: number
  xAt: (index: number) => number
  yAt: (value: number) => number
  tops: number[][]
  bases: number[][]
}

/** Shared positions for area and line charts. Values stay inside the plot. */
export function buildSeriesLayout({
  labels,
  series,
  stacked,
  width,
  height,
  top = 14,
  bottom = height - 30,
  headroom = 1.1,
  paddingX = 14,
}: SeriesLayoutInput): SeriesLayout {
  const x0 = paddingX
  const x1 = width - paddingX
  const tops = series.map((entry, seriesIndex) => {
    return labels.map((_, index) => {
      const value = entry.values[index] ?? 0
      if (!stacked) {
        return value
      }
      const base = series
        .slice(0, seriesIndex)
        .reduce((sum, previous) => sum + (previous.values[index] ?? 0), 0)
      return base + value
    })
  })
  const bases = series.map((_, seriesIndex) => {
    return labels.map((_, index) => {
      if (!stacked) {
        return 0
      }
      return series
        .slice(0, seriesIndex)
        .reduce((sum, previous) => sum + (previous.values[index] ?? 0), 0)
    })
  })
  const maxValue = chartMax(tops.flat(), headroom)
  const xAt = (index: number) => {
    if (labels.length <= 1) {
      return (x0 + x1) / 2
    }
    return roundCoordinate(x0 + (index / (labels.length - 1)) * (x1 - x0))
  }
  const yAt = (value: number) => {
    return roundCoordinate(bottom - (value / maxValue) * (bottom - top))
  }

  return { x0, x1, top, bottom, maxValue, xAt, yAt, tops, bases }
}

/** Column width for the pointer hit area of a line or area chart. */
export function columnWidth(layout: SeriesLayout, count: number): number {
  if (count <= 1) {
    return layout.x1 - layout.x0
  }
  return (layout.x1 - layout.x0) / (count - 1)
}
