"use client"

import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { resolveChartColor } from "@/src/shared/components/charts/shared/colors"
import { TAU, prefixSums } from "@/src/shared/components/charts/shared/geometry"
import { ChartLegend } from "@/src/shared/components/charts/shared/legend"
import {
  useProgress,
  useTweened,
} from "@/src/shared/components/charts/shared/replay"
import { ChartTooltip } from "@/src/shared/components/charts/shared/tooltip"
import type { DonutChartProps } from "@/src/shared/components/charts/shared/types"
import { progressLabel } from "@/src/shared/components/charts/shared/accessibility"
import { cn } from "@/src/shared/lib/utils"

/** Segmented donut; with `max` and no legend it becomes a progress ring. */
export function DonutChart({
  items,
  size = 220,
  thickness = 16,
  gap = 4,
  max,
  center,
  showLegend = true,
  trackColor,
  valueFormat,
  className,
  ariaLabel,
  replayKey,
}: DonutChartProps) {
  const centerPoint = size / 2
  const radius = centerPoint - thickness / 2 - 8
  const circumference = TAU * radius
  const tweened = useTweened(items.map((item) => item.value))
  const total = max ?? (tweened.reduce((sum, value) => sum + value, 0) || 1)
  const targetTotal =
    max ?? (items.reduce((sum, item) => sum + item.value, 0) || 1)
  const starts = prefixSums(tweened)
  const progress = useProgress(1000, 0, replayKey)
  const inset = gap / 2 + thickness / 2
  const label =
    ariaLabel ??
    `Dona segmentada. ${items
      .map((item) => `${item.label} ${progressLabel(item.value, targetTotal)}`)
      .join(", ")}.`

  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-2", className)}>
      <div className="relative mx-auto" style={{ width: size, height: size }}>
        <ChartSvg
          viewBox={`0 0 ${size} ${size}`}
          label={label}
          className="absolute inset-0"
        >
          {trackColor ? (
            <circle
              cx={centerPoint}
              cy={centerPoint}
              r={radius}
              fill="none"
              stroke={trackColor}
              strokeWidth={thickness}
            />
          ) : null}
          {items.map((item, index) => {
            const color = resolveChartColor(item.color, index)
            const rawValue = tweened[index] ?? 0
            const start = ((starts[index] ?? 0) / total) * circumference
            const length = (rawValue / total) * circumference
            const dash = Math.max(length * progress - gap - thickness, 0)
            const percent = progressLabel(item.value, targetTotal)

            return (
              <ChartTooltip
                key={item.label}
                label={item.label}
                value={valueFormat ? valueFormat(item.value) : percent}
              >
                <circle
                  cx={centerPoint}
                  cy={centerPoint}
                  r={radius}
                  fill="none"
                  stroke={color}
                  strokeWidth={thickness}
                  strokeLinecap="round"
                  strokeDasharray={`${dash} ${circumference}`}
                  strokeDashoffset={-(start + inset)}
                  transform={`rotate(-90 ${centerPoint} ${centerPoint})`}
                  tabIndex={0}
                  role="img"
                  aria-label={`${item.label}: ${percent}`}
                />
              </ChartTooltip>
            )
          })}
        </ChartSvg>
        {(center ?? showLegend) ? (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-center">
            {center ?? (
              <span className="text-[22px] font-medium tabular-nums">
                {Math.round(targetTotal)}
              </span>
            )}
          </span>
        ) : null}
      </div>
      {showLegend ? (
        <ChartLegend
          items={items.map((item, index) => ({
            label: item.label,
            color: resolveChartColor(item.color, index),
            value: valueFormat
              ? valueFormat(item.value)
              : progressLabel(item.value, targetTotal),
          }))}
        />
      ) : null}
    </div>
  )
}
