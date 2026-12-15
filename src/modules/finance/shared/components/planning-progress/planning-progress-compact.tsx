"use client"

import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import {
  TONE_COLOR,
  TONE_ICON,
  type PlanningProgressBadge,
  type PlanningProgressTone,
} from "@/src/modules/finance/shared/components/planning-progress/planning-progress-tone"
import { ProgressChart } from "@/src/shared/components/charts/progress-chart/progress-chart"
import { cn } from "@/src/shared/lib/utils"

type PlanningProgressCompactProps = {
  title: string
  description?: ReactNode
  Icon?: LucideIcon
  leading?: ReactNode
  tone: PlanningProgressTone
  accentColor?: string | null
  tinted: boolean
  badge?: PlanningProgressBadge
  currentHint: string
  currentLabel: ReactNode
  targetHint: string
  targetLabel: ReactNode
  caption?: ReactNode
  decoration?: ReactNode
  barWidth: number
  selectionMark: ReactNode
}

export function PlanningProgressCompact({
  title,
  description,
  Icon,
  leading,
  tone,
  accentColor,
  tinted,
  badge,
  currentHint,
  currentLabel,
  targetHint,
  targetLabel,
  caption,
  decoration,
  barWidth,
  selectionMark,
}: PlanningProgressCompactProps) {
  const showLeading = Boolean(leading) || Boolean(Icon)

  return (
    <>
      {decoration}
      <span className="relative z-10 flex min-w-0 flex-1 items-center gap-2.5">
        {showLeading ? (
          <span
            className={cn(
              "relative flex size-8 shrink-0 items-center justify-center rounded-full",
              tinted || accentColor ? undefined : TONE_ICON[tone],
              tinted && "bg-transparent"
            )}
            style={
              !tinted && accentColor
                ? {
                    backgroundColor: `color-mix(in srgb, ${accentColor} 18%, transparent)`,
                    color: accentColor,
                  }
                : undefined
            }
          >
            {leading ?? (Icon ? <Icon className="size-4" /> : null)}
          </span>
        ) : null}
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span className="min-w-0 truncate text-sm font-medium">
              {title}
            </span>
            <span className="shrink-0 text-sm font-semibold tabular-nums">
              {currentLabel}
            </span>
          </span>
          {description ? (
            <span
              className={cn(
                "mt-0.5 block truncate text-[11px]",
                tinted ? "text-white/70" : "text-muted-foreground"
              )}
            >
              {description}
            </span>
          ) : null}
          <span
            className={cn(
              "mt-0.5 flex items-center justify-between gap-2 text-[11px]",
              tinted ? "text-white/70" : "text-muted-foreground"
            )}
          >
            <span className="min-w-0 truncate">
              {badge?.label ?? currentHint}
            </span>
            <span className="shrink-0 tabular-nums">
              {targetHint} {targetLabel}
            </span>
          </span>
          <span className="mt-1 block">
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
          </span>
          {caption ? (
            <span
              className={cn(
                "mt-0.5 block truncate text-[11px]",
                tinted ? "text-white/70" : "text-muted-foreground"
              )}
            >
              {caption}
            </span>
          ) : null}
        </span>
        {selectionMark}
      </span>
    </>
  )
}
