"use client"

import { buildInstitutionDetailView } from "@/src/modules/finance/institutions/lib/institution-detail-view"
import { useAccounts } from "@/src/modules/finance/shared/hooks/use-accounts"
import { useBalanceSheet } from "@/src/modules/finance/shared/hooks/use-balance-sheet"
import { useCards } from "@/src/modules/finance/shared/hooks/use-cards"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/use-finance-enabled"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/use-institutions"
import {
  useFinanceIntegrity,
  useRecalculateBalance,
} from "@/src/modules/finance/shared/hooks/use-integrity"
import { useLoans } from "@/src/modules/finance/shared/hooks/use-loans"
import { useReconciliationStatus } from "@/src/modules/finance/shared/hooks/use-reconciliations"
import {
  financeErrorMessage,
  financeLoadErrorMessage,
} from "@/src/modules/finance/shared/lib/finance-error"
import { recalculationPayload } from "@/src/modules/finance/shared/lib/integrity"
import { monthKeyFromDate } from "@/src/modules/finance/shared/lib/month-window"
import type { FinanceBalanceDrift } from "@/src/modules/finance/shared/types/entities"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/app-toast"
import { useMemo } from "react"

/** Everything the institution detail reads and derives from the queries. */
export function useInstitutionDetail(institutionId: string) {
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

  const institutionsQuery = useInstitutions(isEnabled)
  const accountsQuery = useAccounts(isEnabled)
  const cardsQuery = useCards(isEnabled)
  const loansQuery = useLoans(isEnabled)
  const balanceSheetQuery = useBalanceSheet(isEnabled)
  const integrityQuery = useFinanceIntegrity(isEnabled)
  const reconciliationStatusQuery = useReconciliationStatus(
    isEnabled,
    monthKeyFromDate(new Date())
  )
  const recalculateBalance = useRecalculateBalance()

  const view = useMemo(
    () =>
      buildInstitutionDetailView({
        institutionId,
        institutions: institutionsQuery.data,
        accounts: accountsQuery.data,
        cards: cardsQuery.data,
        loans: loansQuery.data,
        balanceSheet: balanceSheetQuery.data,
        integrity: integrityQuery.data,
        reconciliationStatus: reconciliationStatusQuery.data,
        display,
      }),
    [
      institutionId,
      institutionsQuery.data,
      accountsQuery.data,
      cardsQuery.data,
      loansQuery.data,
      balanceSheetQuery.data,
      integrityQuery.data,
      reconciliationStatusQuery.data,
      display,
    ]
  )

  function onRecalculate(drift: FinanceBalanceDrift) {
    recalculateBalance.mutate(recalculationPayload(drift), {
      onSuccess: () => appToast.success({ text1: "Saldo corregido" }),
      onError: (error) => appToast.error({ text1: financeErrorMessage(error) }),
    })
  }

  const errors = [
    institutionsQuery.error,
    accountsQuery.error,
    cardsQuery.error,
    loansQuery.error,
    balanceSheetQuery.error,
  ]
  const error = errors.find((candidate) => candidate !== null) ?? null
  const loadingQueries = [
    institutionsQuery,
    accountsQuery,
    cardsQuery,
    loansQuery,
  ]
  const isLoading =
    loadingQueries.some((query) => query.isPending) ||
    (balanceSheetQuery.isPending && !balanceSheetQuery.data)

  return {
    ...view,
    accounts: accountsQuery.data ?? [],
    institutions: institutionsQuery.data ?? [],
    isEnabled,
    baseCurrency: config.baseCurrency,
    display,
    cash: balanceSheetQuery.data?.cash,
    backHref: APP_ROUTES.app.financeProducts,
    isLoading,
    loadErrorMessage: error ? financeLoadErrorMessage(error) : null,
    isRetrying:
      loadingQueries.some((query) => query.isFetching) ||
      balanceSheetQuery.isFetching,
    retry: () => {
      void institutionsQuery.refetch()
      void accountsQuery.refetch()
      void cardsQuery.refetch()
      void loansQuery.refetch()
      void balanceSheetQuery.refetch()
    },
    recalculatePending: recalculateBalance.isPending,
    onRecalculate,
  }
}
