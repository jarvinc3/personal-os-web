"use client"

import { CalendarDaysIcon, CalendarOffIcon } from "lucide-react"

import type { ReactNode } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSubscriptionUpcomingCharge } from "@/src/modules/finance/shared/types/entities.types"
import { recordOptionsToRowActions } from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import { SubscriptionCard } from "@/src/modules/finance/subscriptions/components/list/subscription-card"
import type { SubscriptionListActions } from "@/src/modules/finance/subscriptions/hooks/use-subscription-list-actions"
import { upcomingChargeToCardSource } from "@/src/modules/finance/subscriptions/lib/subscription-card-source"
import type { SubscriptionMonthSummary } from "@/src/modules/finance/subscriptions/lib/subscription-calendar"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"

type SubscriptionDayContentProps = {
  charges: readonly FinanceSubscriptionUpcomingCharge[]
  summary: SubscriptionMonthSummary
  totalLabel: ReactNode
  display: FinanceMoneyDisplay
  today: Date
  windowDays: number
  rowActions: SubscriptionListActions
}

export function SubscriptionDayContent({
  charges,
  summary,
  totalLabel,
  display,
  today,
  windowDays,
  rowActions,
}: SubscriptionDayContentProps) {
  if (charges.length === 0) {
    return (
      <Empty className="py-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarOffIcon />
          </EmptyMedia>
          <EmptyTitle>Sin suscripciones este día</EmptyTitle>
          <EmptyDescription>
            No hay cobros programados para esta fecha.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <>
      <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 p-3">
        <div className="flex min-w-0 flex-col">
          <span className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            <CalendarDaysIcon className="size-3.5" aria-hidden />
            Total del día
          </span>
          <span className="text-lg font-bold tabular-nums">
            {totalLabel ?? `${summary.count} cobros`}
          </span>
          {totalLabel === null ? (
            <span className="text-xs text-muted-foreground">
              Varias monedas
            </span>
          ) : null}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {charges.map((charge) => {
          const source = upcomingChargeToCardSource(charge)
          return (
            <RowActionSurface
              key={charge.id}
              actions={recordOptionsToRowActions(rowActions.optionsFor(source))}
            >
              <SubscriptionCard
                subscription={source}
                display={display}
                today={today}
                windowDays={windowDays}
                variant="compact"
              />
            </RowActionSurface>
          )
        })}
      </div>
    </>
  )
}
