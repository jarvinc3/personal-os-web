"use client"

import { ActivityIcon, Grid3x3Icon, WavesIcon } from "lucide-react"

import { LiquidChart } from "@/src/shared/components/charts/liquid-chart/liquid-chart"
import { ProgressChart } from "@/src/shared/components/charts/progress-chart/progress-chart"
import { WaffleChart } from "@/src/shared/components/charts/waffle-chart/waffle-chart"

import {
  GOALS5,
  PALETTE,
  PROG3,
  PROG4,
  dec,
  scaleVary,
  vary,
  wafFill,
} from "@/src/modules/galleries/chart-gallery/catalog/demo-data"
import type { ChartGalleryEntry } from "@/src/modules/galleries/chart-gallery/catalog/types"

export const progressEntry: ChartGalleryEntry = {
  type: {
    id: "progress",
    name: "Progreso",
    description: "Barras de progreso por categoría, con total segmentado.",
    icon: ActivityIcon,
  },
  variants: [
    {
      id: "segmented",
      label: "Progreso segmentado",
      code: `<ProgressChart items={consumo} unit="h" />`,
      render: ({ replayKey, dataVersion }) => (
        <ProgressChart
          items={PROG4.map((item, index) => ({
            ...item,
            value: dec(scaleVary(item.value, index + 4, dataVersion)),
          }))}
          unit="h"
          animate
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "bar",
      label: "Barra única",
      code: `<ProgressChart items={[{ label: "Gastado", value: 68 }]} max={100} showRows={false} trackColor="var(--muted)" />`,
      render: ({ replayKey, dataVersion }) => (
        <ProgressChart
          items={[
            {
              label: "Gastado",
              value: vary(68, 5, dataVersion),
              color: PALETTE.blue,
            },
          ]}
          max={100}
          showRows={false}
          trackColor="var(--muted)"
          animate
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "categories",
      label: "Progreso por categorías",
      code: `<ProgressChart items={ventas} unit="M" />`,
      render: ({ replayKey, dataVersion }) => (
        <ProgressChart
          items={PROG3.map((item, index) => ({
            ...item,
            value: dec(scaleVary(item.value, index + 7, dataVersion)),
          }))}
          unit="M"
          animate
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "goals",
      label: "Objetivos del mes",
      code: `<ProgressChart items={objetivos} unit="%" />`,
      render: ({ replayKey, dataVersion }) => (
        <ProgressChart
          items={GOALS5.map((item, index) => ({
            ...item,
            value: dec(scaleVary(item.value, index + 11, dataVersion)),
          }))}
          unit="%"
          animate
          replayKey={replayKey}
        />
      ),
    },
  ],
}

export const liquidEntry: ChartGalleryEntry = {
  type: {
    id: "liquid",
    name: "Líquido",
    description: "Nivel lleno con una onda; el texto cambia de color.",
    icon: WavesIcon,
  },
  variants: [
    {
      id: "default",
      label: "Líquido",
      code: `<LiquidChart value={68} />`,
      render: ({ replayKey, dataVersion }) => (
        <LiquidChart value={vary(68, 0, dataVersion)} replayKey={replayKey} />
      ),
    },
    {
      id: "aqua",
      label: "Líquido aqua",
      code: `<LiquidChart value={45} color="var(--chart-3)" />`,
      render: ({ replayKey, dataVersion }) => (
        <LiquidChart
          value={vary(45, 3, dataVersion)}
          color={PALETTE.aqua}
          replayKey={replayKey}
        />
      ),
    },
  ],
}

export const waffleEntry: ChartGalleryEntry = {
  type: {
    id: "waffle",
    name: "Cuadrícula",
    description: "Celdas que se llenan en proporción al valor.",
    icon: Grid3x3Icon,
  },
  variants: [
    {
      id: "ten",
      label: "Cuadrícula 10×10",
      code: `<WaffleChart filled={63} total={100} cols={10} />`,
      render: ({ replayKey, dataVersion }) => (
        <WaffleChart
          filled={vary(63, 0, dataVersion)}
          total={100}
          cols={10}
          color={PALETTE.aqua}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "five",
      label: "Cuadrícula 5×5",
      code: `<WaffleChart filled={14} total={25} cols={5} color="var(--chart-8)" />`,
      render: ({ replayKey, dataVersion }) => (
        <WaffleChart
          filled={wafFill(dataVersion)}
          total={25}
          cols={5}
          color={PALETTE.violet}
          replayKey={replayKey}
        />
      ),
    },
  ],
}
