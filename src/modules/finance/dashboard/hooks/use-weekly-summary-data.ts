"use client"

import { useCallback } from "react"

import { useWeeklySummary } from "@/src/modules/finance/dashboard/hooks/use-weekly-summary"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useBudgets } from "@/src/modules/finance/shared/hooks/planning/use-budgets"
import { useCards } from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import { useLoans } from "@/src/modules/finance/shared/hooks/instruments/use-loans"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import {
  FINANCE_LIST_PAGE_SIZE,
  infiniteListItems,
} from "@/src/modules/finance/shared/lib/query/finance-query-options"

export function useWeeklySummaryData() {
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const summaryQuery = useWeeklySummary(isEnabled)
  const cardsQuery = useCards(isEnabled)
  const accountsQuery = useAccounts(isEnabled)
  const loansQuery = useLoans(isEnabled)
  const budgetsQuery = useBudgets(isEnabled, {
    limit: FINANCE_LIST_PAGE_SIZE,
  })
  const summary = summaryQuery.data
  const refetchSummary = summaryQuery.refetch
  const display = summary
    ? {
        currency: summary.currency,
        showCents: config.display.showCents,
        compactNumbers: config.display.compactNumbers,
        locale: formatLocale,
      }
    : null
  const retry = useCallback(() => {
    void refetchSummary()
  }, [refetchSummary])

  return {
    isEnabled,
    summary,
    display,
    isPending: summaryQuery.isPending,
    isRetrying: summaryQuery.isFetching,
    error: summaryQuery.error,
    retry,
    cards: cardsQuery.data ?? [],
    accounts: accountsQuery.data ?? [],
    loans: loansQuery.data ?? [],
    budgets: infiniteListItems(budgetsQuery.data),
  }
}
