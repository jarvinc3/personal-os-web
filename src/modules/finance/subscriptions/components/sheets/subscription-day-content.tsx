"use client"

import { CalendarDaysIcon, CalendarOffIcon, PlusIcon } from "lucide-react"

import type { ReactNode } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSubscriptionUpcomingCharge } from "@/src/modules/finance/shared/types/entities.types"
import { SubscriptionCard } from "@/src/modules/finance/subscriptions/components/list/subscription-card"
import { upcomingChargeToCardSource } from "@/src/modules/finance/subscriptions/lib/subscription-card-source"
import type { SubscriptionMonthSummary } from "@/src/modules/finance/subscriptions/lib/subscription-calendar"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyContent,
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
  onAdd: () => void
}

export function SubscriptionDayContent({
  charges,
  summary,
  totalLabel,
  display,
  today,
  windowDays,
  onAdd,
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
        <EmptyContent>
          <Button type="button" size="sm" onClick={onAdd}>
            <PlusIcon className="size-4 shrink-0" aria-hidden />
            Agregar
          </Button>
        </EmptyContent>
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
        <Button type="button" size="sm" variant="outline" onClick={onAdd}>
          <PlusIcon className="size-4 shrink-0" aria-hidden />
          Agregar
        </Button>
      </div>
      <div className="flex flex-col gap-2">
        {charges.map((charge) => (
          <SubscriptionCard
            key={charge.id}
            subscription={upcomingChargeToCardSource(charge)}
            display={display}
            today={today}
            windowDays={windowDays}
            variant="compact"
          />
        ))}
      </div>
    </>
  )
}
