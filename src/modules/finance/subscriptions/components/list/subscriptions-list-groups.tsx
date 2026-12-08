"use client"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceSubscriptionGroupBy,
} from "@/src/modules/finance/shared/types/entities.types"
import { SubscriptionCard } from "@/src/modules/finance/subscriptions/components/list/subscription-card"
import type { SubscriptionGroup } from "@/src/modules/finance/subscriptions/lib/subscription-view"
import { cn } from "@/src/shared/lib/utils"

type SubscriptionsListGroupsProps = {
  groups: SubscriptionGroup[]
  groupBy: FinanceSubscriptionGroupBy
  display: FinanceMoneyDisplay
  accounts: FinanceAccount[]
  cards: FinanceCard[]
  today: Date
  windowDays: number
  isMultiColumn: boolean
}

export function SubscriptionsListGroups({
  groups,
  groupBy,
  display,
  accounts,
  cards,
  today,
  windowDays,
  isMultiColumn,
}: SubscriptionsListGroupsProps) {
  return (
    <div className="flex flex-col gap-4">
      {groups.map((group) => (
        <div key={group.key} className="flex flex-col gap-2">
          {groupBy !== "none" ? (
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {group.label}
            </p>
          ) : null}
          <div
            className={cn(
              "grid grid-cols-1 gap-3",
              isMultiColumn && "md:grid-cols-2"
            )}
          >
            {group.items.map((subscription) => (
              <SubscriptionCard
                key={subscription.id}
                subscription={subscription}
                display={display}
                cards={cards}
                accounts={accounts}
                today={today}
                windowDays={windowDays}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
