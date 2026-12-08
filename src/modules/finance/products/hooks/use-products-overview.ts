"use client"

import { useMemo } from "react"

import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useBalanceSheet } from "@/src/modules/finance/shared/hooks/accounts/use-balance-sheet"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { useCards } from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import { useLoans } from "@/src/modules/finance/shared/hooks/instruments/use-loans"
import { useMonthExpenseTrend } from "@/src/modules/finance/shared/hooks/query/use-month-expense-trend"
import { useReconciliationStatus } from "@/src/modules/finance/shared/hooks/transactions/use-reconciliations"
import { monthKeyFromDate } from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"

export function useProductsOverview(enabled: boolean) {
  const { trend } = useMonthExpenseTrend(enabled)
  const institutionsQuery = useInstitutions(enabled)
  const accountsQuery = useAccounts(enabled)
  const cardsQuery = useCards(enabled)
  const loansQuery = useLoans(enabled)
  const categoriesQuery = useCategories(enabled)
  const balanceSheetQuery = useBalanceSheet(enabled)
  const reconciliationStatusQuery = useReconciliationStatus(
    enabled,
    monthKeyFromDate(new Date())
  )
  const reconciliationItems = reconciliationStatusQuery.data?.items

  const errorMessage = useMemo(() => {
    const error =
      institutionsQuery.error ??
      accountsQuery.error ??
      cardsQuery.error ??
      loansQuery.error ??
      balanceSheetQuery.error
    return error ? financeErrorMessage(error) : null
  }, [
    institutionsQuery.error,
    accountsQuery.error,
    cardsQuery.error,
    loansQuery.error,
    balanceSheetQuery.error,
  ])

  const stackPending =
    institutionsQuery.isPending ||
    accountsQuery.isPending ||
    cardsQuery.isPending ||
    loansQuery.isPending ||
    (balanceSheetQuery.isPending && !balanceSheetQuery.data)

  const isRetrying =
    institutionsQuery.isFetching ||
    accountsQuery.isFetching ||
    cardsQuery.isFetching ||
    loansQuery.isFetching ||
    balanceSheetQuery.isFetching

  function refetch(): void {
    void institutionsQuery.refetch()
    void accountsQuery.refetch()
    void cardsQuery.refetch()
    void loansQuery.refetch()
    void balanceSheetQuery.refetch()
  }

  return {
    trend,
    institutionsQuery,
    accountsQuery,
    cardsQuery,
    loansQuery,
    categoriesQuery,
    balanceSheetQuery,
    reconciliationItems,
    errorMessage,
    stackPending,
    isRetrying,
    refetch,
  }
}

export type ProductsOverview = ReturnType<typeof useProductsOverview>
