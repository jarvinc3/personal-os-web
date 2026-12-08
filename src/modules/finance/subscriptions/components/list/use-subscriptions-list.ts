"use client"

import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useCards } from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import { useSubscriptions } from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import {
  activeSubscriptionFilterCount,
  subscriptionFilterChips,
  subscriptionListQuery,
  subscriptionMethodLabel,
  type SubscriptionFilters,
} from "@/src/modules/finance/subscriptions/lib/subscription-filters"
import { groupSubscriptions } from "@/src/modules/finance/subscriptions/lib/subscription-view"
import type { FinanceSubscriptionGroupBy } from "@/src/modules/finance/shared/types/entities.types"

type SubscriptionsListInput = {
  isEnabled: boolean
  filters: SubscriptionFilters
  groupBy: FinanceSubscriptionGroupBy
}

export function useSubscriptionsList({
  isEnabled,
  filters,
  groupBy,
}: SubscriptionsListInput) {
  const listQuery = useSubscriptions(isEnabled, subscriptionListQuery(filters))
  const accountsQuery = useAccounts(isEnabled)
  const cardsQuery = useCards(isEnabled)
  const categoriesQuery = useCategories(isEnabled)
  const items = infiniteListItems(listQuery.data)
  const accounts = accountsQuery.data ?? []
  const cards = cardsQuery.data ?? []
  const categories = categoriesQuery.data ?? []
  const chips = subscriptionFilterChips({
    filters,
    methodLabel: subscriptionMethodLabel({
      method: filters.method,
      accounts,
      cards,
    }),
    categoryLabels: Object.fromEntries(
      categories.map((category) => [category.id, category.name])
    ),
  })

  return {
    listQuery,
    items,
    accounts,
    cards,
    chips,
    activeFilterCount: activeSubscriptionFilterCount(filters),
    groups: groupSubscriptions(items, groupBy),
  }
}
