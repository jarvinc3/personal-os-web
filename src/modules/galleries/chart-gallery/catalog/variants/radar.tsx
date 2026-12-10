"use client"

import { RadarIcon } from "lucide-react"

import { RadarChart } from "@/src/shared/components/charts/radar-chart/radar-chart"

import {
  PALETTE,
  SKILLS4,
  TEAM5,
  jitArr,
} from "@/src/modules/galleries/chart-gallery/catalog/demo-data"
import type { ChartGalleryEntry } from "@/src/modules/galleries/chart-gallery/catalog/types"

export const radarEntry: ChartGalleryEntry = {
  type: {
    id: "radar",
    name: "Radar",
    description: "Polígonos que se deforman con los valores de cada eje.",
    icon: RadarIcon,
  },
  variants: [
    {
      id: "pentagon",
      label: "Pentágono",
      code: `<RadarChart axes={ejes} values={valores} />`,
      render: ({ replayKey, dataVersion }) => (
        <RadarChart
          axes={["Fuerza", "Velocidad", "Resistencia", "Técnica", "Equilibrio"]}
          values={jitArr([80, 60, 90, 50, 70], 0, dataVersion)}
          color={PALETTE.orange}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "hexagon",
      label: "Hexágono",
      code: `<RadarChart axes={seisEjes} values={valores} />`,
      render: ({ replayKey, dataVersion }) => (
        <RadarChart
          axes={[
            "Ataque",
            "Defensa",
            "Velocidad",
            "Técnica",
            "Resistencia",
            "Equilibrio",
          ]}
          values={jitArr([70, 85, 60, 90, 55, 75], 0, dataVersion)}
          color={PALETTE.orange}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "skills",
      label: "Habilidades (4 ejes)",
      code: `<RadarChart axes={habilidades} values={valores} />`,
      render: ({ replayKey, dataVersion }) => (
        <RadarChart
          axes={SKILLS4}
          values={jitArr([70, 85, 60, 75], 0, dataVersion)}
          color={PALETTE.orange}
          replayKey={replayKey}
        />
      ),
    },
    {
      id: "team",
      label: "Evaluación de equipo (5)",
      code: `<RadarChart axes={equipo} values={valores} color="var(--chart-8)" />`,
      render: ({ replayKey, dataVersion }) => (
        <RadarChart
          axes={TEAM5}
          values={jitArr([80, 65, 90, 55, 72], 0, dataVersion)}
          color={PALETTE.violet}
          replayKey={replayKey}
        />
      ),
    },
  ],
}
