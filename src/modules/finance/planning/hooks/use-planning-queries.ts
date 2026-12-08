"use client"

import { useMemo } from "react"

import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { useLoans } from "@/src/modules/finance/shared/hooks/instruments/use-loans"
import { useReceivables } from "@/src/modules/finance/shared/hooks/planning/use-receivables"
import { useSavingsGoals } from "@/src/modules/finance/shared/hooks/planning/use-savings-goals"
import { filterCategoriesByType } from "@/src/modules/finance/shared/lib/catalog/category-tree"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { visibleReceivables } from "@/src/modules/finance/shared/lib/planning/planning-lists"

export function usePlanningQueries(enabled: boolean) {
  const categoriesQuery = useCategories(enabled)
  const institutionsQuery = useInstitutions(enabled)
  const savingsQuery = useSavingsGoals(enabled)
  const loansQuery = useLoans(enabled)
  const receivablesQuery = useReceivables(enabled)

  const hasExpenseCategories =
    filterCategoriesByType(categoriesQuery.data ?? [], "EXPENSE").length > 0
  const savings = savingsQuery.data ?? []
  const loans = loansQuery.data ?? []
  const listedReceivables = visibleReceivables(receivablesQuery.data ?? [])

  const errorMessage = useMemo(() => {
    const error =
      savingsQuery.error ?? loansQuery.error ?? receivablesQuery.error
    return error ? financeErrorMessage(error) : null
  }, [savingsQuery.error, loansQuery.error, receivablesQuery.error])

  function retry() {
    void savingsQuery.refetch()
    void loansQuery.refetch()
    void receivablesQuery.refetch()
  }

  return {
    savingsQuery,
    loansQuery,
    receivablesQuery,
    institutions: institutionsQuery.data ?? [],
    hasExpenseCategories,
    savings,
    loans,
    listedReceivables,
    errorMessage,
    isRetrying:
      savingsQuery.isFetching ||
      loansQuery.isFetching ||
      receivablesQuery.isFetching,
    savingsPending: savingsQuery.isPending && !savingsQuery.data,
    loansPending: loansQuery.isPending && !loansQuery.data,
    receivablesPending: receivablesQuery.isPending && !receivablesQuery.data,
    retry,
  }
}
