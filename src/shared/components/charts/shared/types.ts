import type { ReactNode } from "react"

export type ChartDatum = {
  label: string
  value: number
  /** Overrides the theme color for this datum. */
  color?: string
}

export type ChartSeries = {
  label: string
  /** Overrides the theme color for this series. */
  color?: string
  values: number[]
}

export type BarDatum = {
  label: string
  value: number
  /** Second series: the cap in a stacked bar or the second group. */
  extra?: number
  /** Overrides the base color for this datum. */
  color?: string
}

export type RadialSegment = {
  label: string
  value: number
  color?: string
  /** Pale fill for a secondary part, such as the debt of an institution. */
  opacity?: number
}

export type RadialCategory = {
  key?: string
  label: string
  segments: RadialSegment[]
}

export type RidgeRow = {
  label: string
  color?: string
  values: number[]
}

export type ProgressItem = {
  label: string
  value: number
  color?: string
}

export type GridItem = {
  label: string
  value: number
  max: number
  color?: string
}

export type GaugeZone = {
  to: number
  label: string
  color?: string
}

export type ChartReplay = {
  /** Change it to play the entry animation again. */
  replayKey?: unknown
}

export type ChartBaseProps = ChartReplay & {
  className?: string
  ariaLabel?: string
}

export type SeriesChartProps = ChartBaseProps & {
  labels: string[]
  series: ChartSeries[]
  stacked?: boolean
  unit?: string
  height?: number
  showGrid?: boolean
  showLabels?: boolean
  showDots?: boolean
  showYAxis?: boolean
  yAxisFormatter?: (value: number) => string
  yAxisWidth?: number
  xTickEvery?: number
  yDomain?: readonly [number, number]
  paddingX?: number
  valueFormat?: (value: number) => string
}

export type BarChartProps = ChartBaseProps & {
  items: BarDatum[]
  variant?: "stacked" | "grouped" | "horizontal"
  seriesLabels?: readonly [string, string]
  seriesColors?: readonly [string, string]
  unit?: string
  stackGap?: number
  showValues?: boolean
  valueGutter?: number
  showYAxis?: boolean
  yAxisFormatter?: (value: number) => string
  yAxisWidth?: number
  yTickCount?: number
  xTickEvery?: number
  valueFormat?: (value: number) => string
}

export type DonutChartProps = ChartBaseProps & {
  items: ChartDatum[]
  size?: number
  thickness?: number
  gap?: number
  /** Total to measure the arcs against when the data is a single progress value. */
  max?: number
  center?: ReactNode
  showLegend?: boolean
  /** A ring without legend that can live inside a span or a card row. */
  inline?: boolean
  interactive?: boolean
  animate?: boolean
  trackColor?: string
  valueFormat?: (value: number) => string
  /** Segment that stays highlighted; the rest dims. */
  selectedIndex?: number | null
  /** When set, every segment becomes a button that selects itself. */
  onSelect?: (index: number) => void
}

export type SectorChartProps = ChartBaseProps & {
  items: ChartDatum[]
  size?: number
  max?: number
}

export type RoseChartProps = SectorChartProps

export type RadarChartProps = ChartBaseProps & {
  axes: string[]
  values: number[]
  max?: number
  size?: number
  color?: string
  valueFormat?: (value: number) => string
}

export type RadialBarChartProps = ChartBaseProps & {
  categories: RadialCategory[]
  legend: readonly { label: string; color?: string }[]
  max: number
  thickness?: number
  gap?: number
  activeKey?: string | null
  onSelect?: (key: string) => void
  animate?: boolean
  showLabels?: boolean
  center?: ReactNode
  centerClassName?: string
  valueFormat?: (value: number) => string
}

export type RadialGridChartProps = ChartBaseProps & {
  items: GridItem[]
  cols?: number
  valueFormat?: (value: number) => string
}

export type GaugeChartProps = ChartBaseProps & {
  value: number
  max?: number
  zones: GaugeZone[]
  color?: string
  valueFormat?: (value: number) => string
}

export type HeatmapChartProps = ChartBaseProps & {
  rows: string[]
  cols: string[]
  values: number[][]
  color?: string
  valueFormat?: (value: number) => string
}

export type RidgelineChartProps = ChartBaseProps & {
  rows: RidgeRow[]
  width?: number
  height?: number
}

export type ProgressChartProps = ChartBaseProps & {
  items: ProgressItem[]
  unit?: string
  showRows?: boolean
  interactive?: boolean
  animate?: boolean
  max?: number
  trackColor?: string
  barHeight?: number
  totalBarHeight?: number
  valueFormat?: (value: number) => string
}

export type WaffleChartProps = ChartBaseProps & {
  filled: number
  total?: number
  cols?: number
  color?: string
  size?: number
}

export type LiquidChartProps = ChartBaseProps & {
  value: number
  color?: string
  size?: number
}
