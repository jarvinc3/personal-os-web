"use client"

import { useSubscriptionsUpcoming } from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import { FINANCE_SECTION_LABEL_CLASS } from "@/src/modules/finance/shared/components/layout/section-label"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { SubscriptionCard } from "@/src/modules/finance/subscriptions/components/list/subscription-card"
import { upcomingChargeToCardSource } from "@/src/modules/finance/subscriptions/lib/subscription-card-source"
import { ErrorState } from "@/src/shared/components/feedback/error-state"

type CalendarUpcomingSectionProps = {
  isEnabled: boolean
  display: FinanceMoneyDisplay
  today: Date
  windowDays: number
}

export function CalendarUpcomingSection({
  isEnabled,
  display,
  today,
  windowDays,
}: CalendarUpcomingSectionProps) {
  const query = useSubscriptionsUpcoming(isEnabled, { days: windowDays })
  const charges = query.data?.items ?? []

  if (query.isError) {
    return (
      <section className="flex flex-col gap-2">
        <p className={FINANCE_SECTION_LABEL_CLASS}>Próximos cobros</p>
        <ErrorState
          message={financeErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      </section>
    )
  }
  if (charges.length === 0) {
    return null
  }

  return (
    <section className="flex flex-col gap-2">
      <p className={FINANCE_SECTION_LABEL_CLASS}>Próximos cobros</p>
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
    </section>
  )
}
