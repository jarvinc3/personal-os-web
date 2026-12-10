"use client"

import { ChartSplineIcon } from "lucide-react"

import { RidgelineChart } from "@/src/shared/components/charts/ridgeline-chart/ridgeline-chart"

import {
  ANIOS,
  DAYS,
  ridgeRows,
} from "@/src/modules/galleries/chart-gallery/catalog/demo-data"
import type { ChartGalleryEntry } from "@/src/modules/galleries/chart-gallery/catalog/types"

export const ridgelineEntry: ChartGalleryEntry = {
  type: {
    id: "ridgeline",
    name: "Ridgeline",
    description: "Crestas superpuestas para comparar distribuciones.",
    icon: ChartSplineIcon,
  },
  variants: [
    {
      id: "five",
      label: "Ridgeline 5 filas",
      code: `<RidgelineChart rows={dias} />`,
      render: ({ replayKey, dataVersion }) => (
        <RidgelineChart
          rows={ridgeRows(dataVersion, ["Lun", "Mar", "Mié", "Jue", "Vie"])}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "three",
      label: "Ridgeline 3 filas",
      code: `<RidgelineChart rows={trimestres} />`,
      render: ({ replayKey, dataVersion }) => (
        <RidgelineChart
          rows={ridgeRows(dataVersion, ["Q1", "Q2", "Q3"])}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "week",
      label: "Distribución semanal (7)",
      code: `<RidgelineChart rows={dias} height={360} />`,
      render: ({ replayKey, dataVersion }) => (
        <RidgelineChart
          rows={ridgeRows(dataVersion, DAYS)}
          height={360}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "years",
      label: "Distribución por año (3)",
      code: `<RidgelineChart rows={años} />`,
      render: ({ replayKey, dataVersion }) => (
        <RidgelineChart
          rows={ridgeRows(dataVersion, ANIOS)}
          replayKey={replayKey}
        />
      ),
    },
  ],
}
