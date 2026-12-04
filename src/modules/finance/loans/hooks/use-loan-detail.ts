"use client"

import { buildLoanDetailView } from "@/src/modules/finance/loans/lib/loan-detail-view"
import { useAccounts } from "@/src/modules/finance/shared/hooks/use-accounts"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/use-finance-enabled"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/use-institutions"
import { useLoanInstallments } from "@/src/modules/finance/shared/hooks/use-loan-installments"
import { useLoans } from "@/src/modules/finance/shared/hooks/use-loans"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/finance-error"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/finance-query-options"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import type { FinanceLoanInstallment } from "@/src/modules/finance/shared/types/entities"
import { useMemo } from "react"

export type LoanDetailInstallments = {
  items: readonly FinanceLoanInstallment[]
  isPending: boolean
  isError: boolean
  error: unknown
  isFetching: boolean
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onRetry: () => void
  onLoadMore: () => void
}

/** Everything the loan detail reads and derives from the finance queries. */
export function useLoanDetail(loanId: string) {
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

  const loansQuery = useLoans(isEnabled)
  const institutionsQuery = useInstitutions(isEnabled)
  const accountsQuery = useAccounts(isEnabled)
  const installmentsQuery = useLoanInstallments(isEnabled, loanId)
  const loan =
    (loansQuery.data ?? []).find((item) => item.id === loanId) ?? null
  const installments = infiniteListItems(installmentsQuery.data)
  const view = useMemo(
    () =>
      buildLoanDetailView({
        loan,
        institutions: institutionsQuery.data,
        accounts: accountsQuery.data,
        installments,
        display,
      }),
    [loan, institutionsQuery.data, accountsQuery.data, installments, display]
  )

  return {
    loan,
    ...view,
    display,
    installments: {
      items: installments,
      isPending: installmentsQuery.isPending,
      isError: installmentsQuery.isError,
      error: installmentsQuery.error,
      isFetching: installmentsQuery.isFetching,
      hasNextPage: installmentsQuery.hasNextPage,
      isFetchingNextPage: installmentsQuery.isFetchingNextPage,
      onRetry: () => void installmentsQuery.refetch(),
      onLoadMore: () => void installmentsQuery.fetchNextPage(),
    } satisfies LoanDetailInstallments,
    backHref: APP_ROUTES.app.financeLoans,
    isPending: loansQuery.isPending,
    isRetrying: loansQuery.isFetching,
    loadErrorMessage: loansQuery.error
      ? financeLoadErrorMessage(loansQuery.error)
      : null,
    retry: () => void loansQuery.refetch(),
  }
}
