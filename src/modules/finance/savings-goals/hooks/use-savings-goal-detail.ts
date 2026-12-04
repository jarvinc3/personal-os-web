"use client"

import { buildSavingsGoalDetailView } from "@/src/modules/finance/savings-goals/lib/savings-goal-detail-view"
import { useAccounts } from "@/src/modules/finance/shared/hooks/use-accounts"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/use-finance-enabled"
import {
  useSavingsGoalContributions,
  useSavingsGoals,
} from "@/src/modules/finance/shared/hooks/use-savings-goals"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/finance-error"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/finance-query-options"
import { useMemo } from "react"

/** Everything the savings goal detail reads and derives from the queries. */
export function useSavingsGoalDetail(goalId: string) {
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const display = useMemo(
    () => ({
      currency: config.baseCurrency,
      showCents: config.display.showCents,
      compactNumbers: config.display.compactNumbers,
      locale: formatLocale,
    }),
    [
      config.baseCurrency,
      config.display.showCents,
      config.display.compactNumbers,
      formatLocale,
    ]
  )
  const goalsQuery = useSavingsGoals(isEnabled)
  const accountsQuery = useAccounts(isEnabled)
  const contributionsQuery = useSavingsGoalContributions(isEnabled, goalId)
  const goal =
    (goalsQuery.data ?? []).find((item) => item.id === goalId) ?? null
  const accounts = accountsQuery.data ?? []
  const view = useMemo(
    () => buildSavingsGoalDetailView({ goal, display }),
    [goal, display]
  )

  return {
    goal,
    ...view,
    display,
    accounts,
    goalAccount: goal
      ? (accounts.find((account) => account.id === goal.accountId) ?? null)
      : null,
    contributions: {
      items: infiniteListItems(contributionsQuery.data),
      isPending: contributionsQuery.isPending,
      isError: contributionsQuery.isError,
      error: contributionsQuery.error,
      isFetching: contributionsQuery.isFetching,
      hasNextPage: contributionsQuery.hasNextPage,
      isFetchingNextPage: contributionsQuery.isFetchingNextPage,
      onRetry: () => void contributionsQuery.refetch(),
      onLoadMore: () => void contributionsQuery.fetchNextPage(),
    },
    isPending: goalsQuery.isPending,
    isRetrying: goalsQuery.isFetching,
    loadErrorMessage: goalsQuery.error
      ? financeLoadErrorMessage(goalsQuery.error)
      : null,
    retry: () => void goalsQuery.refetch(),
  }
}
