"use client"

import { useSubscriptionsUpcoming } from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import { FINANCE_SECTION_LABEL_CLASS } from "@/src/modules/finance/shared/components/layout/section-label"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { EntityActionRow } from "@/src/modules/finance/shared/components/entity-action-row"
import { SubscriptionCard } from "@/src/modules/finance/subscriptions/components/list/subscription-card"
import type { SubscriptionListActions } from "@/src/modules/finance/subscriptions/hooks/use-subscription-list-actions"
import { upcomingChargeToCardSource } from "@/src/modules/finance/subscriptions/lib/subscription-card-source"
import { ErrorState } from "@/src/shared/components/feedback/error-state"

type CalendarUpcomingSectionProps = {
  isEnabled: boolean
  display: FinanceMoneyDisplay
  today: Date
  windowDays: number
  rowActions: SubscriptionListActions
}

export function CalendarUpcomingSection({
  isEnabled,
  display,
  today,
  windowDays,
  rowActions,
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
        {charges.map((charge) => {
          const source = upcomingChargeToCardSource(charge)
          return (
            <EntityActionRow
              key={charge.id}
              options={rowActions.optionsFor(source)}
            >
              <SubscriptionCard
                subscription={source}
                display={display}
                today={today}
                windowDays={windowDays}
                variant="compact"
              />
            </EntityActionRow>
          )
        })}
      </div>
    </section>
  )
}
