"use client"

import { ChartPieIcon } from "lucide-react"

import { DonutChart } from "@/src/shared/components/charts/donut-chart/donut-chart"

import {
  CHANNELS5,
  DONUT,
  PALETTE,
  vary,
  withVal,
} from "@/src/modules/galleries/chart-gallery/catalog/demo-data"
import type { ChartGalleryEntry } from "@/src/modules/galleries/chart-gallery/catalog/types"

export const donutEntry: ChartGalleryEntry = {
  type: {
    id: "donut",
    name: "Dona",
    description: "Anillos segmentados con extremos redondeados.",
    icon: ChartPieIcon,
  },
  variants: [
    {
      id: "segmented",
      label: "Dona segmentada",
      code: `<DonutChart items={items} />`,
      render: ({ replayKey, dataVersion }) => (
        <DonutChart items={withVal(DONUT, dataVersion)} replayKey={replayKey} />
      ),
    },
    {
      id: "thick",
      label: "Dona gruesa",
      code: `<DonutChart items={items.slice(0, 3)} thickness={26} gap={6} />`,
      render: ({ replayKey, dataVersion }) => (
        <DonutChart
          items={withVal(DONUT.slice(0, 3), dataVersion)}
          thickness={26}
          gap={6}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "goal",
      label: "Progreso de meta",
      code: `<DonutChart items={completado} center="68%" />`,
      render: ({ replayKey, dataVersion }) => {
        const done = Math.min(95, Math.max(5, vary(68, 0, dataVersion)))
        return (
          <DonutChart
            items={[
              { label: "Completado", value: done, color: PALETTE.aqua },
              { label: "Pendiente", value: 100 - done, color: PALETTE.gray },
            ]}
            center={`${done}%`}
            replayKey={replayKey}
          />
        )
      },
    },
    {
      id: "ring",
      label: "Anillo de progreso",
      code: `<DonutChart items={[{ label: "Completado", value: 68 }]} max={100} showLegend={false} center="68%" trackColor="var(--muted)" />`,
      render: ({ replayKey, dataVersion }) => (
        <DonutChart
          items={[{ label: "Completado", value: vary(68, 2, dataVersion) }]}
          max={100}
          showLegend={false}
          center={`${vary(68, 2, dataVersion)}%`}
          trackColor="var(--muted)"
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "channels",
      label: "Canales de venta",
      code: `<DonutChart items={channels} thickness={14} gap={6} />`,
      render: ({ replayKey, dataVersion }) => (
        <DonutChart
          items={withVal(CHANNELS5, dataVersion)}
          thickness={14}
          gap={6}
          replayKey={replayKey}
        />
      ),
    },
  ],
}
