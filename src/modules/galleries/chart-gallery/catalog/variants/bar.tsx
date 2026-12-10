"use client"

import { ChartBarIcon } from "lucide-react"

import { BarChart } from "@/src/shared/components/charts/bar-chart/bar-chart"

import {
  PALETTE,
  barData,
  categoryBars,
  monthBars,
} from "@/src/modules/galleries/chart-gallery/catalog/demo-data"
import type { ChartGalleryEntry } from "@/src/modules/galleries/chart-gallery/catalog/types"

function barSeries(version: number) {
  return barData(version)
}

export const barEntry: ChartGalleryEntry = {
  type: {
    id: "bar",
    name: "Barras",
    description: "Verticales u horizontales, simples, apiladas o agrupadas.",
    icon: ChartBarIcon,
  },
  variants: [
    {
      id: "stacked",
      label: "Apiladas con tapa",
      code: `<BarChart items={days} unit="h" seriesLabels={["Running", "Swimming"]} />`,
      render: ({ replayKey, dataVersion }) => (
        <BarChart
          items={barSeries(dataVersion)}
          unit="h"
          seriesLabels={["Running", "Swimming"]}
          seriesColors={[PALETTE.sky, PALETTE.mint]}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "grouped",
      label: "Múltiples",
      code: `<BarChart items={days} variant="grouped" seriesLabels={["Running", "Swimming"]} />`,
      render: ({ replayKey, dataVersion }) => (
        <BarChart
          items={barSeries(dataVersion)}
          variant="grouped"
          unit="h"
          seriesLabels={["Running", "Swimming"]}
          seriesColors={[PALETTE.sky, PALETTE.mint]}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "grouped-simple",
      label: "Múltiples simples",
      code: `<BarChart items={months} variant="grouped" seriesLabels={["Ventas", "Extra"]} />`,
      render: ({ replayKey, dataVersion }) => (
        <BarChart
          items={monthBars(dataVersion)}
          variant="grouped"
          seriesLabels={["Ventas", "Extra"]}
          seriesColors={[PALETTE.sky, PALETTE.mint]}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "horizontal",
      label: "Horizontales",
      code: `<BarChart items={categories} variant="horizontal" unit="h" />`,
      render: ({ replayKey, dataVersion }) => (
        <BarChart
          items={categoryBars(dataVersion)}
          variant="horizontal"
          unit="h"
          seriesColors={[PALETTE.blue, PALETTE.mint]}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "horizontal-stacked",
      label: "Horizontales apiladas",
      code: `<BarChart items={categories} variant="horizontal" seriesLabels={["Running", "Swimming"]} />`,
      render: ({ replayKey, dataVersion }) => (
        <BarChart
          items={categoryBars(dataVersion, true)}
          variant="horizontal"
          unit="h"
          seriesLabels={["Running", "Swimming"]}
          seriesColors={[PALETTE.sky, PALETTE.mint]}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "horizontal-values",
      label: "Horizontales con valor",
      code: `<BarChart items={categories} variant="horizontal" showValues valueGutter={96} />`,
      render: ({ replayKey, dataVersion }) => (
        <BarChart
          items={categoryBars(dataVersion)}
          variant="horizontal"
          showValues
          valueGutter={96}
          seriesColors={[PALETTE.blue, PALETTE.mint]}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "simple",
      label: "Simples",
      code: `<BarChart items={months} seriesLabels={["Ventas", "Extra"]} />`,
      render: ({ replayKey, dataVersion }) => (
        <BarChart
          items={monthBars(dataVersion)}
          seriesLabels={["Ventas", "Extra"]}
          seriesColors={[PALETTE.sky, PALETTE.mint]}
          replayKey={replayKey}
        />
      ),
    },
  ],
}
