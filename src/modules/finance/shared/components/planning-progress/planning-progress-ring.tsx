"use client"

import { DonutChart } from "@/src/shared/components/charts/donut-chart/donut-chart"
import {
  clampPct,
  TONE_COLOR,
  type PlanningProgressTone,
} from "@/src/modules/finance/shared/components/planning-progress/planning-progress-tone"
import { cn } from "@/src/shared/lib/utils"

type PlanningProgressRingProps = {
  value: number | null
  tone: PlanningProgressTone
  accentColor?: string | null
  tinted: boolean
  hint?: string
}

export function PlanningProgressRing({
  value,
  tone,
  accentColor,
  tinted,
  hint,
}: PlanningProgressRingProps) {
  const label = value === null ? "—" : `${Math.round(value)}%`

  return (
    <span className="flex w-14 shrink-0 flex-col items-center gap-0.5">
      <DonutChart
        items={[
          {
            label: "Avance",
            value: value === null ? 0 : clampPct(value),
            color: tinted ? "#ffffff" : (accentColor ?? TONE_COLOR[tone]),
          },
        ]}
        max={100}
        size={56}
        thickness={4}
        inline
        interactive={false}
        animate={false}
        showLegend={false}
        trackColor={tinted ? "rgb(255 255 255 / 25%)" : "var(--muted)"}
        center={
          <span className="text-[11px] font-semibold tabular-nums">
            {label}
          </span>
        }
        ariaLabel={hint ? `Avance ${hint}` : "Avance"}
      />
      {hint ? (
        <span
          className={cn(
            "text-[9px] tracking-wide uppercase",
            tinted ? "text-white/70" : "text-muted-foreground"
          )}
        >
          {hint}
        </span>
      ) : null}
    </span>
  )
}
