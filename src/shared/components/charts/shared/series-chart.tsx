"use client"

import { useId } from "react"

import { describeSeries } from "@/src/shared/components/charts/shared/accessibility"
import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { resolveChartColor } from "@/src/shared/components/charts/shared/colors"
import {
  areaPath,
  formatChartValue,
  smoothPath,
  type Point,
} from "@/src/shared/components/charts/shared/geometry"
import {
  useProgress,
  useTweened,
} from "@/src/shared/components/charts/shared/replay"
import {
  buildSeriesLayout,
  columnWidth,
  type SeriesLayout,
} from "@/src/shared/components/charts/shared/series-geometry"
import { ChartTooltip } from "@/src/shared/components/charts/shared/tooltip"
import type {
  ChartSeries,
  SeriesChartProps,
} from "@/src/shared/components/charts/shared/types"

const WIDTH = 320
const GRID_FRACTIONS = [0.25, 0.5, 0.75, 1] as const

type SeriesKind = "area" | "line"

type SeriesPathProps = {
  kind: SeriesKind
  series: ChartSeries
  index: number
  layout: SeriesLayout
  tweened: number[]
  showDots: boolean
}

function SeriesPath({
  kind,
  series,
  index,
  layout,
  tweened,
  showDots,
}: SeriesPathProps) {
  const color = resolveChartColor(series.color, index)
  const topPoints: Point[] = tweened.map((value, pointIndex) => {
    return [
      layout.xAt(pointIndex),
      layout.yAt(layout.tops[index]![pointIndex] ?? value),
    ]
  })
  const bottomPoints: Point[] = tweened
    .map((_, pointIndex) => {
      return [
        layout.xAt(pointIndex),
        layout.yAt(layout.bases[index]![pointIndex] ?? 0),
      ] as Point
    })
    .reverse()
  const line = smoothPath(topPoints)

  return (
    <g>
      {kind === "area" ? (
        <path
          d={areaPath(topPoints, bottomPoints)}
          fill={color}
          fillOpacity={0.28}
        />
      ) : null}
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {kind === "line" && showDots
        ? topPoints.map(([pointX, pointY], pointIndex) => (
            <circle
              key={`${series.label}-${pointIndex}`}
              cx={pointX}
              cy={pointY}
              r={3.5}
              fill={color}
              className="stroke-card"
              strokeWidth={1.5}
            />
          ))
        : null}
    </g>
  )
}

type SeriesHitsProps = {
  labels: string[]
  series: ChartSeries[]
  values: number[][]
  layout: SeriesLayout
  height: number
  unit: string
  formatValue: (value: number) => string
}

function SeriesHits({
  labels,
  series,
  values,
  layout,
  height,
  unit,
  formatValue,
}: SeriesHitsProps) {
  const hitWidth = columnWidth(layout, labels.length)

  return labels.map((label, index) => {
    const rows = series.map((entry, seriesIndex) => {
      const color = resolveChartColor(entry.color, seriesIndex)
      const value = values[seriesIndex]?.[index] ?? 0
      return {
        label: entry.label,
        value: `${formatValue(value)}${unit}`,
        color,
      }
    })
    return (
      <ChartTooltip key={label} label={label} rows={rows}>
        <rect
          x={layout.xAt(index) - hitWidth / 2}
          y={0}
          width={hitWidth}
          height={height}
          fill="transparent"
          tabIndex={0}
          role="img"
          aria-label={`${label}: ${rows
            .map((row) => `${row.label} ${row.value}`)
            .join(", ")}`}
        />
      </ChartTooltip>
    )
  })
}

function SeriesAxes({
  labels,
  layout,
  height,
  showGrid,
  showLabels,
}: {
  labels: string[]
  layout: SeriesLayout
  height: number
  showGrid: boolean
  showLabels: boolean
}) {
  const gridMax = layout.maxValue / 1.1

  return (
    <>
      {showGrid
        ? GRID_FRACTIONS.map((fraction) => {
            const y = layout.yAt(gridMax * fraction)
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
      {showLabels
        ? labels.map((label, index) => (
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
          ))
        : null}
    </>
  )
}

type SeriesChartComponentProps = SeriesChartProps & {
  kind: SeriesKind
}

/** Shared renderer for the area and line charts. */
export function SeriesChart({
  kind,
  labels,
  series,
  stacked = false,
  unit = "",
  height = 210,
  showGrid = true,
  showLabels = true,
  showDots = kind === "line",
  paddingX = 14,
  valueFormat = formatChartValue,
  className,
  ariaLabel,
  replayKey,
}: SeriesChartComponentProps) {
  const clipId = useId().replace(/:/g, "")
  const flat = useTweened(series.flatMap((entry) => entry.values))
  const tweenedSeries = series.map((entry, index) => {
    return {
      ...entry,
      values: flat.slice(index * labels.length, (index + 1) * labels.length),
    }
  })
  const layout = buildSeriesLayout({
    labels,
    series: tweenedSeries,
    stacked,
    width: WIDTH,
    height,
    top: 14,
    bottom: showLabels ? height - 30 : height - 6,
    paddingX,
  })
  const progress = useProgress(1100, 0, replayKey)
  const title = kind === "area" ? "Gráfica de área" : "Gráfica de líneas"

  return (
    <ChartSvg
      viewBox={`0 0 ${WIDTH} ${height}`}
      label={ariaLabel ?? describeSeries({ title, labels, series, unit })}
      className={className}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={0} y={0} width={WIDTH * progress} height={height} />
        </clipPath>
      </defs>
      <SeriesAxes
        labels={labels}
        layout={layout}
        height={height}
        showGrid={showGrid}
        showLabels={showLabels}
      />
      <g clipPath={`url(#${clipId})`}>
        {tweenedSeries.map((entry, index) => (
          <SeriesPath
            key={entry.label}
            kind={kind}
            series={entry}
            index={index}
            layout={layout}
            tweened={entry.values}
            showDots={showDots}
          />
        ))}
      </g>
      <SeriesHits
        labels={labels}
        series={series}
        values={tweenedSeries.map((entry) => entry.values)}
        layout={layout}
        height={height}
        unit={unit}
        formatValue={valueFormat}
      />
    </ChartSvg>
  )
}
