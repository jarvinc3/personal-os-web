"use client"

import { useQueries } from "@tanstack/react-query"
import { useMemo } from "react"

import { apiGet } from "@/src/config/api-client"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { useCards } from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import { useLoans } from "@/src/modules/finance/shared/hooks/instruments/use-loans"
import { useReceivables } from "@/src/modules/finance/shared/hooks/planning/use-receivables"
import { useSavingsGoals } from "@/src/modules/finance/shared/hooks/planning/use-savings-goals"
import { useBudgetStatus } from "@/src/modules/finance/shared/hooks/query/use-analytics"
import { buildDestinationPickerGroups } from "@/src/modules/finance/shared/lib/accounts/destination-picker"
import { loanScheduleQueryKey } from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import { asFinanceArray } from "@/src/modules/finance/shared/lib/planning/planning-lists"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceInstitution,
  FinanceLoanInstallment,
} from "@/src/modules/finance/shared/types/entities.types"
import type { PlanningInstallmentCandidate } from "@/src/modules/finance/transactions/lib/transaction/planning/planning-link-compatibility"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"

export function useTransactionFormQueries({
  enabled,
  planningEnabled = enabled,
}: {
  enabled: boolean
  planningEnabled?: boolean
}) {
  const accountsQuery = useAccounts(enabled)
  const cardsQuery = useCards(enabled)
  const categoriesQuery = useCategories(enabled)
  const budgetStatusQuery = useBudgetStatus(enabled)
  const institutionsQuery = useInstitutions(enabled)
  const loansQuery = useLoans(planningEnabled)
  const receivablesQuery = useReceivables(planningEnabled)
  const savingsGoalsQuery = useSavingsGoals(planningEnabled)
  const accounts = useMemo<FinanceAccount[]>(
    () => accountsQuery.data ?? [],
    [accountsQuery.data]
  )
  const cards = useMemo<FinanceCard[]>(
    () => cardsQuery.data ?? [],
    [cardsQuery.data]
  )
  const categories = useMemo<FinanceCategory[]>(
    () => categoriesQuery.data ?? [],
    [categoriesQuery.data]
  )
  const institutions = useMemo<FinanceInstitution[]>(
    () => institutionsQuery.data ?? [],
    [institutionsQuery.data]
  )
  const groups = useMemo(
    () => buildDestinationPickerGroups({ institutions, accounts, cards }),
    [institutions, accounts, cards]
  )
  const planningLoans = useMemo(
    () =>
      (loansQuery.data ?? []).filter(
        (loan) =>
          loan.isActive && loan.paidInstallments < loan.totalInstallments
      ),
    [loansQuery.data]
  )
  const scheduleQueries = useQueries({
    queries: planningLoans.map((loan) => ({
      queryKey: loanScheduleQueryKey(loan.id),
      queryFn: async (): Promise<FinanceLoanInstallment[]> =>
        asFinanceArray<FinanceLoanInstallment>(
          await apiGet(API_ENDPOINTS.FINANCE.LOAN_SCHEDULE(loan.id))
        ),
      enabled: planningEnabled,
    })),
  })
  const planningInstallments: PlanningInstallmentCandidate[] =
    planningLoans.flatMap((loan, index) => {
      const installments = scheduleQueries[index]?.data ?? []
      return installments.map((installment) => ({
        loanId: loan.id,
        lenderName: loan.lenderName,
        currency: loan.currency,
        installment,
      }))
    })

  return {
    accountsQuery,
    cardsQuery,
    institutionsQuery,
    accounts,
    cards,
    categories,
    institutions,
    groups,
    hasTargets: accounts.length > 0 || cards.length > 0,
    targetsReady: accountsQuery.isSuccess && cardsQuery.isSuccess,
    targetsLoaded:
      accountsQuery.isSuccess &&
      cardsQuery.isSuccess &&
      institutionsQuery.isSuccess,
    budgetStatusQuery,
    planningInstallments,
    planningGoals: savingsGoalsQuery.data ?? [],
    planningReceivables: receivablesQuery.data ?? [],
  }
}
