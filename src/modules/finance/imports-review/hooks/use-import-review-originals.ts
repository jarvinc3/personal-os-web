"use client"

import { filterReversalOriginals } from "@/src/modules/finance/imports-review/lib/reversal-originals"
import { useInfiniteFinanceList } from "@/src/modules/finance/shared/hooks/query/use-infinite-finance-list"
import { toUserWallClock } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import {
  FINANCE_LIST_PAGE_SIZE,
  infiniteListItems,
} from "@/src/modules/finance/shared/lib/query/finance-query-options"
import {
  FINANCE_TRANSACTIONS_QUERY_KEY,
  type FinancePaginated,
} from "@/src/modules/finance/shared/types/api.types"
import type {
  FinanceTransaction,
  ImportReviewCandidate,
} from "@/src/modules/finance/shared/types/entities.types"
import { useUserTimeZone } from "@/src/modules/settings/hooks/use-user-time-zone"
import {
  resolveInfiniteListErrorState,
  type InfiniteListErrorState,
} from "@/src/shared/lib/feedback/infinite-list-error"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"

type UseImportReviewOriginalsInput = {
  enabled: boolean
  search: string
  candidate: ImportReviewCandidate
}

export type ImportReviewOriginalsQuery = {
  transactions: readonly FinanceTransaction[]
  error: unknown
  errorState: InfiniteListErrorState
  isPending: boolean
  isFetching: boolean
  isFetchingNextPage: boolean
  hasNextPage: boolean
  onRetry: () => void
  onLoadMore: () => void
}

/** Carga los gastos confirmados que pueden ser el original de un reverso. */
export function useImportReviewOriginals({
  enabled,
  search,
  candidate,
}: UseImportReviewOriginalsInput): ImportReviewOriginalsQuery {
  const timeZone = useUserTimeZone()
  const trimmedSearch = search.trim()
  const query = useInfiniteFinanceList<FinancePaginated<FinanceTransaction>>({
    queryKey: [
      ...FINANCE_TRANSACTIONS_QUERY_KEY,
      "import-review-originals",
      trimmedSearch,
      timeZone,
    ],
    endpoint: API_ENDPOINTS.FINANCE.TRANSACTIONS,
    params: {
      limit: FINANCE_LIST_PAGE_SIZE,
      type: "DEBIT",
      status: "CONFIRMED",
      search: trimmedSearch,
    },
    select: (data) => ({
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        items: page.items.map((transaction) =>
          toUserWallClock(transaction, timeZone)
        ),
      })),
    }),
    enabled,
  })
  const transactions = filterReversalOriginals(
    infiniteListItems(query.data),
    candidate
  )
  return {
    transactions,
    error: query.error,
    errorState: resolveInfiniteListErrorState({
      hasError: query.isError,
      itemCount: transactions.length,
    }),
    isPending: query.isPending,
    isFetching: query.isFetching,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    onRetry: () => void query.refetch(),
    onLoadMore: () => void query.fetchNextPage(),
  }
}
