"use client"

import type { ReactNode } from "react"
import { CheckIcon, type LucideIcon } from "lucide-react"

import { PlanningProgressRing } from "@/src/modules/finance/shared/components/planning-progress/planning-progress-ring"
import {
  TONE_ICON,
  type PlanningProgressBadge,
  type PlanningProgressTone,
} from "@/src/modules/finance/shared/components/planning-progress/planning-progress-tone"
import { Badge } from "@/src/shared/components/ui/badge"
import { cn } from "@/src/shared/lib/utils"

type PlanningProgressHeadlineProps = {
  title: string
  description?: ReactNode
  Icon?: LucideIcon
  leading?: ReactNode
  tone: PlanningProgressTone
  accentColor?: string | null
  tinted: boolean
  badge?: PlanningProgressBadge
  progress: number | null
  progressHint?: string
  selection?: { selected: boolean; dimmed?: boolean }
}

export function PlanningProgressHeadline({
  title,
  description,
  Icon,
  leading,
  tone,
  accentColor,
  tinted,
  badge,
  progress,
  progressHint,
  selection,
}: PlanningProgressHeadlineProps) {
  const showLeading = Boolean(leading) || Boolean(Icon)

  return (
    <span className="flex items-start gap-3">
      {showLeading ? (
        <span
          className={cn(
            "relative flex size-10 shrink-0 items-center justify-center rounded-full",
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
          {leading ?? (Icon ? <Icon className="size-5" /> : null)}
          {selection ? (
            <span
              aria-hidden="true"
              className={cn(
                "absolute -right-0.5 -bottom-0.5 flex size-5 items-center justify-center rounded-full border-2",
                selection.selected
                  ? "border-info bg-info text-white"
                  : "border-border bg-background"
              )}
            >
              {selection.selected ? <CheckIcon className="size-3" /> : null}
            </span>
          ) : null}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-2">
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">{title}</span>
            {description ? (
              <span
                className={cn(
                  "block text-xs",
                  tinted ? "text-white/70" : "text-muted-foreground",
                  typeof description === "string" && "truncate"
                )}
              >
                {description}
              </span>
            ) : null}
          </span>
          {badge ? (
            <Badge
              variant={badge.variant ?? "secondary"}
              className={
                tinted ? "border-transparent bg-white/15 text-white" : undefined
              }
            >
              {badge.label}
            </Badge>
          ) : null}
        </span>
      </span>
      <PlanningProgressRing
        value={progress}
        tone={tone}
        accentColor={accentColor}
        tinted={tinted}
        hint={progressHint}
      />
    </span>
  )
}
