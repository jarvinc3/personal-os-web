"use client"

import type { ReactNode } from "react"

import {
  TONE_BAR,
  type PlanningProgressTone,
} from "@/src/modules/finance/shared/components/planning-progress/planning-progress-tone"
import { cn } from "@/src/shared/lib/utils"

type PlanningProgressFiguresProps = {
  currentHint: string
  currentLabel: string
  targetHint: string
  targetLabel: string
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
      <span
        className={cn(
          "h-2 w-full overflow-hidden rounded-full",
          tinted ? "bg-white/20" : "bg-muted"
        )}
      >
        <span
          className={cn(
            "block h-full rounded-full transition-[width]",
            tinted || accentColor ? undefined : TONE_BAR[tone],
            tinted && "bg-white"
          )}
          style={{
            width: `${barWidth}%`,
            backgroundColor: tinted ? undefined : (accentColor ?? undefined),
          }}
        />
      </span>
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
