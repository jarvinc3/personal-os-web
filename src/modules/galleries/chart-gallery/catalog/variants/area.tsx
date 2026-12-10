"use client"

import { ChartAreaIcon } from "lucide-react"

import { AreaChart } from "@/src/shared/components/charts/area-chart/area-chart"

import {
  CHANNEL_MONTHS,
  DAYS,
  DAY_HOURS,
  HOURS12,
  MONTHS,
  MONTH_VALUE,
  PAL8,
  PALETTE,
  jitArr,
} from "@/src/modules/galleries/chart-gallery/catalog/demo-data"
import type { ChartGalleryEntry } from "@/src/modules/galleries/chart-gallery/catalog/types"

export const areaEntry: ChartGalleryEntry = {
  type: {
    id: "area",
    name: "Área",
    description: "Series con relleno bajo la curva, simples o apiladas.",
    icon: ChartAreaIcon,
  },
  variants: [
    {
      id: "simple",
      label: "Área simple",
      code: `<AreaChart labels={DAYS} series={[{ label: "Pasos", values }]} />`,
      render: ({ replayKey, dataVersion }) => (
        <AreaChart
          labels={DAYS}
          series={[
            {
              label: "Pasos",
              color: PALETTE.aqua,
              values: jitArr([40, 55, 48, 70, 62, 80, 66], 0, dataVersion),
            },
          ]}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "stacked",
      label: "Áreas apiladas",
      code: `<AreaChart labels={DAYS} stacked series={series} />`,
      render: ({ replayKey, dataVersion }) => (
        <AreaChart
          labels={DAYS}
          stacked
          series={[
            {
              label: "Audio",
              color: PALETTE.violet,
              values: jitArr([20, 25, 18, 30, 28, 35, 22], 10, dataVersion),
            },
            {
              label: "Video",
              color: PALETTE.blue,
              values: jitArr([30, 28, 40, 35, 42, 50, 38], 20, dataVersion),
            },
            {
              label: "Lectura",
              color: PALETTE.aqua,
              values: jitArr([12, 15, 10, 18, 14, 20, 16], 30, dataVersion),
            },
          ]}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "monthly",
      label: "Área mensual",
      code: `<AreaChart labels={MONTHS} series={[{ label: "Ingresos", values }]} />`,
      render: ({ replayKey, dataVersion }) => (
        <AreaChart
          labels={MONTHS}
          series={[
            {
              label: "Ingresos",
              color: PALETTE.violet,
              values: jitArr(MONTH_VALUE, 40, dataVersion),
            },
          ]}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "daily",
      label: "Área diaria (12 h)",
      code: `<AreaChart labels={HOURS12} series={[{ label: "Sesiones", values }]} />`,
      render: ({ replayKey, dataVersion }) => (
        <AreaChart
          labels={HOURS12}
          series={[
            {
              label: "Sesiones",
              color: PALETTE.orange,
              values: jitArr(DAY_HOURS, 50, dataVersion),
            },
          ]}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "channels",
      label: "Área por canal (apilada)",
      code: `<AreaChart labels={MONTHS} stacked series={channels} />`,
      render: ({ replayKey, dataVersion }) => (
        <AreaChart
          labels={MONTHS}
          stacked
          series={CHANNEL_MONTHS.map((channel, index) => ({
            label: channel.label,
            color: PAL8[index],
            values: jitArr(channel.base, 60 + index * 7, dataVersion),
          }))}
          replayKey={replayKey}
        />
      ),
    },
  ],
}
