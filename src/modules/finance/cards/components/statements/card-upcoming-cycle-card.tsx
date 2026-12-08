"use client"

import { CardStatementCycleDates } from "@/src/modules/finance/cards/components/statements/card-statement-cycle-dates"
import type { UpcomingCardCycle } from "@/src/modules/finance/shared/lib/instruments/cards/card-credit"
import { Badge } from "@/src/shared/components/ui/badge"
import { cn } from "@/src/shared/lib/utils"

export const STATEMENT_CARD_CLASS =
  "flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"

type CardUpcomingCycleCardProps = {
  upcomingCycle: UpcomingCardCycle
}

export function CardUpcomingCycleCard({
  upcomingCycle,
}: CardUpcomingCycleCardProps) {
  return (
    <article className={cn(STATEMENT_CARD_CLASS, "border-dashed")}>
      <div className="flex items-start justify-between gap-3">
        <CardStatementCycleDates
          cycleEnd={upcomingCycle.cycleEnd}
          dueDate={upcomingCycle.dueDate}
        />
        <Badge variant="outline">En curso</Badge>
      </div>
      <p className="text-sm text-muted-foreground">
        El balance se calcula cuando el ciclo cierre.
      </p>
    </article>
  )
}
