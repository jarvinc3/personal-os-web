"use client"

import { Grid3x3Icon } from "lucide-react"

import { HeatmapChart } from "@/src/shared/components/charts/heatmap-chart/heatmap-chart"

import {
  ANIOS,
  DAYS,
  HOURS12,
  MESES12,
  PALETTE,
  ROWS7,
  SEMANAS,
  genMat,
} from "@/src/modules/galleries/chart-gallery/catalog/demo-data"
import type { ChartGalleryEntry } from "@/src/modules/galleries/chart-gallery/catalog/types"

export const heatmapEntry: ChartGalleryEntry = {
  type: {
    id: "heatmap",
    name: "Mapa de calor",
    description: "Matriz de intensidad por días, semanas, meses o años.",
    icon: Grid3x3Icon,
  },
  variants: [
    {
      id: "hours",
      label: "Días × horas",
      code: `<HeatmapChart rows={ROWS7} cols={HOURS12} values={valores} />`,
      render: ({ replayKey, dataVersion }) => (
        <HeatmapChart
          rows={ROWS7}
          cols={HOURS12}
          values={genMat({
            rows: ROWS7,
            cols: HOURS12,
            version: dataVersion,
            seed: 0,
          })}
          color={PALETTE.blue}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "weekdays",
      label: "Días de la semana",
      code: `<HeatmapChart rows={["Semana"]} cols={DAYS} values={valores} color="var(--chart-3)" />`,
      render: ({ replayKey, dataVersion }) => (
        <HeatmapChart
          rows={["Semana"]}
          cols={DAYS}
          values={genMat({
            rows: ["Semana"],
            cols: DAYS,
            version: dataVersion,
            seed: 2,
          })}
          color={PALETTE.aqua}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "weeks",
      label: "Semanas del mes",
      code: `<HeatmapChart rows={SEMANAS} cols={DAYS} values={valores} color="var(--chart-2)" />`,
      render: ({ replayKey, dataVersion }) => (
        <HeatmapChart
          rows={SEMANAS}
          cols={DAYS}
          values={genMat({
            rows: SEMANAS,
            cols: DAYS,
            version: dataVersion,
            seed: 4,
          })}
          color={PALETTE.orange}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "years",
      label: "Meses de varios años",
      code: `<HeatmapChart rows={ANIOS} cols={MESES12} values={valores} color="var(--chart-8)" />`,
      render: ({ replayKey, dataVersion }) => (
        <HeatmapChart
          rows={ANIOS}
          cols={MESES12}
          values={genMat({
            rows: ANIOS,
            cols: MESES12,
            version: dataVersion,
            seed: 6,
          })}
          color={PALETTE.violet}
          replayKey={replayKey}
        />
      ),
    },
  ],
}
