"use client"

import { ChartLineIcon } from "lucide-react"

import { LineChart } from "@/src/shared/components/charts/line-chart/line-chart"

import {
  DAYS,
  MESES12,
  MONTHS,
  MONTH_VALUE,
  PALETTE,
  WEEK_NOW,
  WEEK_PREV,
  YEARS3_MONTHS,
  jitArr,
} from "@/src/modules/galleries/chart-gallery/catalog/demo-data"
import type { ChartGalleryEntry } from "@/src/modules/galleries/chart-gallery/catalog/types"

export const lineEntry: ChartGalleryEntry = {
  type: {
    id: "line",
    name: "Línea",
    description: "Trazos suaves con puntos y lectura de todas las series.",
    icon: ChartLineIcon,
  },
  variants: [
    {
      id: "simple",
      label: "Línea simple",
      code: `<LineChart labels={MONTHS} series={[{ label: "Ventas", values }]} />`,
      render: ({ replayKey, dataVersion }) => (
        <LineChart
          labels={MONTHS}
          series={[
            {
              label: "Ventas",
              color: PALETTE.blue,
              values: jitArr(MONTH_VALUE, 0, dataVersion),
            },
          ]}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "multi",
      label: "Varias líneas",
      code: `<LineChart labels={MONTHS} series={series} />`,
      render: ({ replayKey, dataVersion }) => (
        <LineChart
          labels={MONTHS}
          series={[
            {
              label: "Online",
              color: PALETTE.orange,
              values: jitArr([210, 240, 300, 280, 330, 360], 5, dataVersion),
            },
            {
              label: "Tienda",
              color: PALETTE.aqua,
              values: jitArr([150, 160, 170, 190, 180, 210], 15, dataVersion),
            },
            {
              label: "App",
              color: PALETTE.violet,
              values: jitArr([90, 120, 160, 150, 200, 240], 25, dataVersion),
            },
          ]}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "week",
      label: "Semana vs semana anterior",
      code: `<LineChart labels={DAYS} series={[esta, anterior]} />`,
      render: ({ replayKey, dataVersion }) => (
        <LineChart
          labels={DAYS}
          series={[
            {
              label: "Esta semana",
              color: PALETTE.aqua,
              values: jitArr(WEEK_NOW, 70, dataVersion),
            },
            {
              label: "Semana anterior",
              color: PALETTE.gray,
              values: jitArr(WEEK_PREV, 80, dataVersion),
            },
          ]}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "years",
      label: "Tendencia anual (3 años)",
      code: `<LineChart labels={MESES12} series={years} />`,
      render: ({ replayKey, dataVersion }) => (
        <LineChart
          labels={MESES12}
          series={YEARS3_MONTHS.map((year, index) => ({
            label: year.label,
            color: year.color,
            values: jitArr(year.base, 90 + index * 11, dataVersion),
          }))}
          replayKey={replayKey}
        />
      ),
    },
  ],
}
