"use client"

import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import type { PlanningProgressBadge } from "@/src/modules/finance/shared/components/planning-progress/planning-progress-tone"
import { Badge } from "@/src/shared/components/ui/badge"

type PlanningProgressInlineProps = {
  title: string
  Icon?: LucideIcon
  leading?: ReactNode
  badge?: PlanningProgressBadge
  selectionMark: ReactNode
}

export function PlanningProgressInline({
  title,
  Icon,
  leading,
  badge,
  selectionMark,
}: PlanningProgressInlineProps) {
  const showLeading = Boolean(leading) || Boolean(Icon)

  return (
    <span className="relative z-10 flex min-w-0 items-center gap-1.5">
      {showLeading ? (
        <span className="flex size-5 shrink-0 items-center justify-center">
          {leading ?? (Icon ? <Icon className="size-4" /> : null)}
        </span>
      ) : null}
      <span className="min-w-0 truncate text-sm font-medium">{title}</span>
      {badge ? (
        <Badge variant={badge.variant ?? "secondary"} className="shrink-0">
          {badge.label}
        </Badge>
      ) : null}
      {selectionMark}
    </span>
  )
}
