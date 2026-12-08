"use client"

import { CalendarDaysIcon, CalendarOffIcon } from "lucide-react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSubscriptionUpcomingCharge } from "@/src/modules/finance/shared/types/entities.types"
import { SubscriptionCard } from "@/src/modules/finance/subscriptions/components/list/subscription-card"
import { upcomingChargeToCardSource } from "@/src/modules/finance/subscriptions/lib/subscription-card-source"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"

type CalendarRemainingSectionProps = {
  charges: FinanceSubscriptionUpcomingCharge[]
  display: FinanceMoneyDisplay
  today: Date
  windowDays: number
}

export function CalendarRemainingSection({
  charges,
  display,
  today,
  windowDays,
}: CalendarRemainingSectionProps) {
  return (
    <SummarySection title="Restante del mes" icon={CalendarDaysIcon}>
      {charges.length === 0 ? (
        <Empty className="py-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarOffIcon />
            </EmptyMedia>
            <EmptyTitle>Sin cobros por delante</EmptyTitle>
            <EmptyDescription>
              No quedan cargos este mes para las suscripciones activas.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        charges.map((charge) => (
          <SubscriptionCard
            key={charge.id}
            subscription={upcomingChargeToCardSource(charge)}
            display={display}
            today={today}
            windowDays={windowDays}
            variant="compact"
          />
        ))
      )}
    </SummarySection>
  )
}
