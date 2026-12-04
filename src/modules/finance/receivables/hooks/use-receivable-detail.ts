"use client"

import { buildReceivableDetailView } from "@/src/modules/finance/receivables/lib/receivable-detail-view"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/use-finance-enabled"
import {
  useReceivablePayments,
  useReceivables,
} from "@/src/modules/finance/shared/hooks/use-receivables"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/finance-error"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/finance-query-options"
import { useMemo } from "react"

/** Everything the receivable detail reads and derives from the queries. */
export function useReceivableDetail(receivableId: string) {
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
  const receivablesQuery = useReceivables(isEnabled)
  const paymentsQuery = useReceivablePayments(isEnabled, receivableId)
  const receivable =
    (receivablesQuery.data ?? []).find((item) => item.id === receivableId) ??
    null
  const payments = infiniteListItems(paymentsQuery.data)
  const view = useMemo(
    () => buildReceivableDetailView({ receivable, display }),
    [receivable, display]
  )

  return {
    receivable,
    ...view,
    display,
    payments: {
      items: payments,
      isPending: paymentsQuery.isPending,
      isError: paymentsQuery.isError,
      error: paymentsQuery.error,
      isFetching: paymentsQuery.isFetching,
      hasNextPage: paymentsQuery.hasNextPage,
      isFetchingNextPage: paymentsQuery.isFetchingNextPage,
      onRetry: () => void paymentsQuery.refetch(),
      onLoadMore: () => void paymentsQuery.fetchNextPage(),
    },
    isPending: receivablesQuery.isPending,
    isRetrying: receivablesQuery.isFetching,
    loadErrorMessage: receivablesQuery.error
      ? financeLoadErrorMessage(receivablesQuery.error)
      : null,
    retry: () => void receivablesQuery.refetch(),
  }
}
