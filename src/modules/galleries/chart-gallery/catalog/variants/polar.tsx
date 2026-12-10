"use client"

import { ChartPieIcon, ChartSplineIcon } from "lucide-react"

import { RoseChart } from "@/src/shared/components/charts/rose-chart/rose-chart"
import { SectorChart } from "@/src/shared/components/charts/sector-chart/sector-chart"

import {
  DAYS,
  DAY_SECTORS,
  EMO6,
  EMO8,
  MONTHS12_DATA,
  PAL8,
  jit,
  withVal,
} from "@/src/modules/galleries/chart-gallery/catalog/demo-data"
import type { ChartGalleryEntry } from "@/src/modules/galleries/chart-gallery/catalog/types"

export const sectorEntry: ChartGalleryEntry = {
  type: {
    id: "sector",
    name: "Sectores",
    description: "Un sector por categoría; el relleno crece con el valor.",
    icon: ChartPieIcon,
  },
  variants: [
    {
      id: "eight",
      label: "Sectores (8)",
      code: `<SectorChart items={emociones} max={14} />`,
      render: ({ replayKey, dataVersion }) => (
        <SectorChart
          items={withVal(EMO8, dataVersion)}
          max={14}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "six",
      label: "Sectores (6)",
      code: `<SectorChart items={emociones} max={12} />`,
      render: ({ replayKey, dataVersion }) => (
        <SectorChart
          items={withVal(EMO6, dataVersion)}
          max={12}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "days",
      label: "Sectores por día",
      code: `<SectorChart items={dias} max={12} />`,
      render: ({ replayKey, dataVersion }) => (
        <SectorChart
          items={DAYS.map((label, index) => ({
            label,
            value: jit(DAY_SECTORS[index]!, index, dataVersion),
            color: PAL8[index],
          }))}
          max={12}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "months",
      label: "Sectores por mes",
      code: `<SectorChart items={meses} max={14} />`,
      render: ({ replayKey, dataVersion }) => (
        <SectorChart
          items={MONTHS12_DATA(dataVersion)}
          max={14}
          replayKey={replayKey}
        />
      ),
    },
  ],
}

export const roseEntry: ChartGalleryEntry = {
  type: {
    id: "rose",
    name: "Rosa polar",
    description: "Radio según el valor sobre un ángulo fijo por categoría.",
    icon: ChartSplineIcon,
  },
  variants: [
    {
      id: "six",
      label: "Rosa polar (6)",
      code: `<RoseChart items={emociones} max={12} />`,
      render: ({ replayKey, dataVersion }) => (
        <RoseChart
          items={withVal(EMO6, dataVersion)}
          max={12}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "eight",
      label: "Rosa polar (8)",
      code: `<RoseChart items={emociones} max={14} />`,
      render: ({ replayKey, dataVersion }) => (
        <RoseChart
          items={withVal(EMO8, dataVersion)}
          max={14}
          replayKey={replayKey}
        />
      ),
    },
  ],
}
