"use client"

import { CircleDashedIcon, GaugeIcon, ChartColumnBigIcon } from "lucide-react"

import { GaugeChart } from "@/src/shared/components/charts/gauge-chart/gauge-chart"
import { RadialBarChart } from "@/src/shared/components/charts/radial-bar-chart/radial-bar-chart"
import { RadialGridChart } from "@/src/shared/components/charts/radial-grid-chart/radial-grid-chart"

import {
  GRID_BASE,
  PALETTE,
  RAD_LEGEND,
  ZONES3,
  jit,
  radialCats,
  radialSimple,
} from "@/src/modules/galleries/chart-gallery/catalog/demo-data"
import type { ChartGalleryEntry } from "@/src/modules/galleries/chart-gallery/catalog/types"

export const radialBarEntry: ChartGalleryEntry = {
  type: {
    id: "radial-bar",
    name: "Barras radiales",
    description: "Arcos concéntricos con varios segmentos por fila.",
    icon: ChartColumnBigIcon,
  },
  variants: [
    {
      id: "categories",
      label: "Barras radiales",
      code: `<RadialBarChart categories={categorias} legend={leyenda} max={600} />`,
      render: ({ replayKey, dataVersion }) => (
        <RadialBarChart
          categories={radialCats(dataVersion)}
          legend={RAD_LEGEND}
          max={600}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "simple",
      label: "Barras radiales simples",
      code: `<RadialBarChart categories={categorias} legend={leyenda} max={300} />`,
      render: ({ replayKey, dataVersion }) => (
        <RadialBarChart
          categories={radialSimple(dataVersion)}
          legend={[{ label: "Ventas", color: PALETTE.aqua }]}
          max={300}
          replayKey={replayKey}
        />
      ),
    },
  ],
}

export const radialGridEntry: ChartGalleryEntry = {
  type: {
    id: "radial-grid",
    name: "Cuadrícula radial",
    description: "Un anillo de progreso por categoría, en cuadrícula.",
    icon: CircleDashedIcon,
  },
  variants: [
    {
      id: "grid",
      label: "Grid",
      code: `<RadialGridChart items={items} cols={3} />`,
      render: ({ replayKey, dataVersion }) => (
        <RadialGridChart
          items={GRID_BASE.map((item, index) => ({
            ...item,
            value: jit(item.value, index, dataVersion),
          }))}
          cols={3}
          replayKey={replayKey}
        />
      ),
    },
  ],
}

export const gaugeEntry: ChartGalleryEntry = {
  type: {
    id: "gauge",
    name: "Medidor",
    description: "Medio círculo por zonas, con el valor al centro.",
    icon: GaugeIcon,
  },
  variants: [
    {
      id: "zones",
      label: "Medidor por zonas",
      code: `<GaugeChart value={72} zones={zonas} color="var(--chart-3)" />`,
      render: ({ replayKey, dataVersion }) => (
        <GaugeChart
          value={jit(72, 0, dataVersion)}
          zones={ZONES3}
          color={PALETTE.green}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "single-zone",
      label: "Medidor de una zona",
      code: `<GaugeChart value={64} zones={[zona]} color="var(--chart-1)" />`,
      render: ({ replayKey, dataVersion }) => (
        <GaugeChart
          value={jit(64, 1, dataVersion)}
          zones={[{ to: 100, color: PALETTE.blue, label: "Progreso" }]}
          color={PALETTE.blue}
          replayKey={replayKey}
        />
      ),
    },
  ],
}
