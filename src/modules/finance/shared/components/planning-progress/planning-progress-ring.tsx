"use client"

import { ProgressRing } from "@/src/shared/components/data-display/progress-ring"
import {
  clampPct,
  TONE_STROKE,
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
      <ProgressRing
        value={value === null ? 0 : clampPct(value)}
        size={56}
        thickness={4}
        arcClassName={TONE_STROKE[tone]}
        color={tinted ? "white" : (accentColor ?? undefined)}
        trackClassName={tinted ? "stroke-white/25" : "stroke-muted"}
        label={hint ? `Avance ${hint}` : "Avance"}
      >
        <span className="text-[11px] font-semibold tabular-nums">{label}</span>
      </ProgressRing>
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
