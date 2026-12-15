"use client"

import type { ReactNode } from "react"

import {
  TONE_COLOR,
  type PlanningProgressTone,
} from "@/src/modules/finance/shared/components/planning-progress/planning-progress-tone"
import { ProgressChart } from "@/src/shared/components/charts/progress-chart/progress-chart"
import { cn } from "@/src/shared/lib/utils"

type PlanningProgressFiguresProps = {
  currentHint: string
  currentLabel: ReactNode
  targetHint: string
  targetLabel: ReactNode
  caption?: ReactNode
  barWidth: number
  tone: PlanningProgressTone
  accentColor?: string | null
  tinted: boolean
}

export function PlanningProgressFigures({
  currentHint,
  currentLabel,
  targetHint,
  targetLabel,
  caption,
  barWidth,
  tone,
  accentColor,
  tinted,
}: PlanningProgressFiguresProps) {
  return (
    <span className="flex flex-col gap-1.5">
      <span className="flex items-end justify-between gap-3">
        <span className="min-w-0">
          <span
            className={cn(
              "block text-xs",
              tinted ? "text-white/70" : "text-muted-foreground"
            )}
          >
            {currentHint}
          </span>
          <span className="block truncate text-sm font-semibold tabular-nums">
            {currentLabel}
          </span>
        </span>
        <span className="min-w-0 text-right">
          <span
            className={cn(
              "block text-xs",
              tinted ? "text-white/70" : "text-muted-foreground"
            )}
          >
            {targetHint}
          </span>
          <span
            className={cn(
              "block truncate text-sm font-medium tabular-nums",
              tinted ? "text-white/80" : "text-muted-foreground"
            )}
          >
            {targetLabel}
          </span>
        </span>
      </span>
      <ProgressChart
        items={[
          {
            label: "Avance",
            value: barWidth,
            color: tinted ? "#ffffff" : (accentColor ?? TONE_COLOR[tone]),
          },
        ]}
        max={100}
        showRows={false}
        interactive={false}
        animate={false}
        totalBarHeight={8}
        trackColor={tinted ? "rgb(255 255 255 / 20%)" : "var(--muted)"}
        ariaLabel="Avance"
      />
      {caption ? (
        <span
          className={cn(
            "text-xs",
            tinted ? "text-white/70" : "text-muted-foreground"
          )}
        >
          {caption}
        </span>
      ) : null}
    </span>
  )
}
