"use client"

import { describeChart } from "@/src/shared/components/charts/shared/accessibility"
import { ChartSvg } from "@/src/shared/components/charts/shared/chart-svg"
import { resolveChartColor } from "@/src/shared/components/charts/shared/colors"
import {
  clamp,
  polar,
  roundSector,
  TAU,
  TOP_ANGLE,
} from "@/src/shared/components/charts/shared/geometry"
import {
  CHART_HOVER_TRANSITION_CLASS,
  chartHoverStyle,
  chartItemHover,
  type ChartItemHover,
  type ChartTooltipContent,
} from "@/src/shared/components/charts/shared/interaction"
import {
  ChartHoverBox,
  useChartHover,
} from "@/src/shared/components/charts/shared/interactive-box"
import {
  useProgress,
  useTweenValue,
} from "@/src/shared/components/charts/shared/replay"
import type {
  ChartDatum,
  SectorChartProps,
} from "@/src/shared/components/charts/shared/types"

type SectorPetalProps = {
  datum: ChartDatum
  index: number
  center: number
  innerRadius: number
  outerRadius: number
  startAngle: number
  endAngle: number
  max: number
  replayKey: unknown
  hover: ChartItemHover
  itemId: number
}

function SectorPetal({
  datum,
  index,
  center,
  innerRadius,
  outerRadius,
  startAngle,
  endAngle,
  max,
  replayKey,
  hover,
  itemId,
}: SectorPetalProps) {
  const progress = useProgress(1000, index * 80, replayKey)
  const value = useTweenValue(datum.value)
  const gapAngle = 2.5 / outerRadius
  const from = startAngle + gapAngle
  const to = endAngle - gapAngle
  const corner = 20
  const shell = roundSector({
    center,
    innerRadius,
    outerRadius,
    startAngle: from,
    endAngle: to,
    cornerRadius: corner,
  })
  const outer = Math.max(
    innerRadius +
      (outerRadius - 8 - innerRadius) * clamp(value / max) * progress,
    innerRadius + 1
  )
  const fill = roundSector({
    center,
    innerRadius,
    outerRadius: outer,
    startAngle: from,
    endAngle: to,
    cornerRadius: corner,
  })
  const [labelX, labelY] = polar({
    radius: innerRadius + (outerRadius - innerRadius) * 0.5,
    angle: (from + to) / 2,
    centerX: center,
    centerY: center,
  })
  const color = resolveChartColor(datum.color, index)

  return (
    <g
      data-chart-item={itemId}
      tabIndex={0}
      role="img"
      aria-label={`${datum.label}: ${Math.round(value)}`}
      className={CHART_HOVER_TRANSITION_CLASS}
      style={chartHoverStyle({ hover, scale: 1.03 })}
    >
      <path
        d={shell}
        fill="currentColor"
        className="text-border"
        fillOpacity={0.35}
      />
      <path d={fill} fill={color} />
      <text
        x={labelX}
        y={labelY}
        textAnchor="middle"
        className="fill-foreground"
        style={{
          paintOrder: "stroke",
          stroke: "var(--card)",
          strokeWidth: 4,
        }}
      >
        <tspan x={labelX} fontSize={20} fontWeight={500}>
          {Math.round(value)}
        </tspan>
        <tspan x={labelX} dy={18} fontSize={13}>
          {datum.label}
        </tspan>
      </text>
    </g>
  )
}

/** Equal-angle petals; the colored fill grows with the value. */
export function SectorChart({
  items,
  size = 360,
  max = 14,
  className,
  ariaLabel,
  replayKey,
}: SectorChartProps) {
  const center = size / 2
  const outerRadius = center - 8
  const innerRadius = 48
  const slice = TAU / Math.max(items.length, 1)
  const hover = useChartHover({
    contentAt: (itemId) => {
      const datum = items[itemId]
      if (!datum) {
        return null
      }
      return {
        title: datum.label,
        value: `${Math.round(datum.value)}`,
        color: resolveChartColor(datum.color, itemId),
      } satisfies ChartTooltipContent
    },
  })

  return (
    <ChartHoverBox hover={hover}>
      <ChartSvg
        viewBox={`0 0 ${size} ${size}`}
        label={ariaLabel ?? describeChart("Gráfica de sectores", items)}
        className={className}
      >
        {items.map((datum, index) => {
          const start = TOP_ANGLE + index * slice
          return (
            <SectorPetal
              key={datum.label}
              datum={datum}
              index={index}
              center={center}
              innerRadius={innerRadius}
              outerRadius={outerRadius}
              startAngle={start}
              endAngle={start + slice}
              max={max}
              replayKey={replayKey}
              hover={chartItemHover(hover.active, index)}
              itemId={index}
            />
          )
        })}
      </ChartSvg>
    </ChartHoverBox>
  )
}
