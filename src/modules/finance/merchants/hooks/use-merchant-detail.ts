"use client"

import { merchantMonthParams } from "@/src/modules/finance/merchants/lib/merchant-query"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useInfiniteFinanceList } from "@/src/modules/finance/shared/hooks/query/use-infinite-finance-list"
import {
  useMerchant,
  useMerchantDuplicates,
} from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import {
  FINANCE_LIST_PAGE_SIZE,
  infiniteListItems,
} from "@/src/modules/finance/shared/lib/query/finance-query-options"
import {
  FINANCE_TRANSACTIONS_QUERY_KEY,
  type FinancePaginated,
} from "@/src/modules/finance/shared/types/api.types"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { useMemo } from "react"

export function useMerchantDetail(merchantId: string) {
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
  const month = useMemo(() => merchantMonthParams(), [])
  const merchantQuery = useMerchant(isEnabled, merchantId)
  const merchant = merchantQuery.data ?? null
  const duplicatesQuery = useMerchantDuplicates(
    isEnabled && Boolean(merchant),
    merchantId
  )
  const movementsQuery = useInfiniteFinanceList<
    FinancePaginated<FinanceTransaction>
  >({
    queryKey: [...FINANCE_TRANSACTIONS_QUERY_KEY, "merchant", merchantId],
    endpoint: API_ENDPOINTS.FINANCE.TRANSACTIONS,
    params: {
      merchantId,
      limit: FINANCE_LIST_PAGE_SIZE,
      groupOperations: true,
    },
    enabled: isEnabled && Boolean(merchant),
  })
  const categoriesQuery = useCategories(isEnabled)
  const movements = infiniteListItems(movementsQuery.data)

  return {
    merchant,
    duplicates: duplicatesQuery.data ?? [],
    movements,
    movementsQuery: {
      isPending: movementsQuery.isPending && !movementsQuery.data,
      isError: movementsQuery.isError,
      error: movementsQuery.error,
      isFetching: movementsQuery.isFetching,
      hasNextPage: movementsQuery.hasNextPage,
      isFetchingNextPage: movementsQuery.isFetchingNextPage,
      onRetry: () => void movementsQuery.refetch(),
      onLoadMore: () => void movementsQuery.fetchNextPage(),
    },
    categories: categoriesQuery.data ?? [],
    display,
    month,
    isPending: merchantQuery.isPending,
    isError: merchantQuery.isError,
    isRetrying: merchantQuery.isFetching,
    loadErrorMessage: merchantQuery.error
      ? financeLoadErrorMessage(merchantQuery.error)
      : null,
    retry: () => void merchantQuery.refetch(),
  }
}
