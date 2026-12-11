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
import { CHART_HOVER_TRANSITION_CLASS } from "@/src/shared/components/charts/shared/interaction"
import {
  ChartHoverBox,
  useChartHover,
} from "@/src/shared/components/charts/shared/interactive-box"
import {
  useProgress,
  useTweenValue,
  useTweened,
} from "@/src/shared/components/charts/shared/replay"
import { seriesTooltip } from "@/src/shared/components/charts/shared/series-tooltip"
import {
  buildSeriesLayout,
  columnWidth,
  type SeriesLayout,
} from "@/src/shared/components/charts/shared/series-geometry"
import { SeriesAxes } from "@/src/shared/components/charts/shared/series-axes"
import type {
  ChartSeries,
  SeriesChartProps,
} from "@/src/shared/components/charts/shared/types"
import { cn } from "@/src/shared/lib/utils"

const WIDTH = 320

type SeriesKind = "area" | "line"

type SeriesPathProps = {
  kind: SeriesKind
  series: ChartSeries
  index: number
  layout: SeriesLayout
  tweened: number[]
  showDots: boolean
  activeIndex: number | null
}

function SeriesPath({
  kind,
  series,
  index,
  layout,
  tweened,
  showDots,
  activeIndex,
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
              r={activeIndex === pointIndex ? 5.5 : 3.5}
              fill={color}
              className={cn("stroke-card", CHART_HOVER_TRANSITION_CLASS)}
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
      <rect
        key={label}
        data-chart-item={index}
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
    )
  })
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
  showYAxis = false,
  yAxisFormatter = formatChartValue,
  yAxisWidth = 40,
  xTickEvery = 1,
  yDomain,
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
  const domainMin = yDomain ? Math.min(...yDomain) : 0
  const domainMax = yDomain ? Math.max(...yDomain) : 0
  // Tween an explicit domain with the series; otherwise a shrinking domain
  // would leave the old points outside the plot.
  const tweenedDomainMin = useTweenValue(domainMin)
  const tweenedDomainMax = useTweenValue(domainMax)
  const layout = buildSeriesLayout({
    labels,
    series: tweenedSeries,
    stacked,
    width: WIDTH,
    height,
    top: 14,
    bottom: showLabels ? height - 30 : height - 6,
    paddingLeft: paddingX + (showYAxis ? yAxisWidth : 0),
    paddingRight: paddingX,
    yDomain: yDomain ? [tweenedDomainMin, tweenedDomainMax] : undefined,
  })
  const progress = useProgress(1100, 0, replayKey)
  const title = kind === "area" ? "Gráfica de área" : "Gráfica de líneas"
  const hover = useChartHover({
    contentAt: (itemId) =>
      seriesTooltip({ labels, series, unit, valueFormat, itemId }),
  })
  const crosshairX = hover.active === null ? null : layout.xAt(hover.active)

  return (
    <ChartHoverBox hover={hover}>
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
          showYAxis={showYAxis}
          yAxisFormatter={yAxisFormatter}
          xTickEvery={xTickEvery}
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
              activeIndex={hover.active}
            />
          ))}
        </g>
        {crosshairX === null ? null : (
          <line
            x1={crosshairX}
            x2={crosshairX}
            y1={14}
            y2={showLabels ? height - 30 : height - 6}
            strokeDasharray="3 3"
            className="stroke-muted-foreground"
          />
        )}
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
    </ChartHoverBox>
  )
}
