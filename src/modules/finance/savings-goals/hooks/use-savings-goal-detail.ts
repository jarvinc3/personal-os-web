"use client"

import { savingsGoalProgressAmount } from "@/src/modules/finance/savings-goals/lib/savings-goal-accounts"
import { buildSavingsGoalDetailView } from "@/src/modules/finance/savings-goals/lib/savings-goal-detail-view"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import {
  useSavingsGoalContributions,
  useSavingsGoals,
} from "@/src/modules/finance/shared/hooks/planning/use-savings-goals"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import { useMemo } from "react"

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
  const storedGoal =
    (goalsQuery.data ?? []).find((item) => item.id === goalId) ?? null
  const accounts = accountsQuery.data ?? []
  const goalAccount = storedGoal
    ? (accounts.find((account) => account.id === storedGoal.accountId) ?? null)
    : null
  const goalAccountBalance = goalAccount?.balance ?? null
  const goal = useMemo(
    () =>
      storedGoal
        ? {
            ...storedGoal,
            currentAmount: savingsGoalProgressAmount(
              storedGoal,
              goalAccountBalance === null
                ? null
                : { balance: goalAccountBalance }
            ),
          }
        : null,
    [storedGoal, goalAccountBalance]
  )
  const view = useMemo(
    () => buildSavingsGoalDetailView({ goal, display }),
    [goal, display]
  )

  return {
    goal,
    ...view,
    display,
    accounts,
    goalAccount,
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
