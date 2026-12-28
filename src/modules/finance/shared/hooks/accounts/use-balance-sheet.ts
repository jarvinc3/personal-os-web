"use client"

import { ApiError, apiGet } from "@/src/config/api-client"
import {
  FINANCE_ACCOUNTS_QUERY_KEY,
  FINANCE_ANALYTICS_QUERY_KEY,
  FINANCE_BALANCE_SHEET_QUERY_KEY,
  FINANCE_CARDS_QUERY_KEY,
  FINANCE_SAVINGS_GOALS_QUERY_KEY,
  FINANCE_TRANSACTIONS_QUERY_KEY,
} from "@/src/modules/finance/shared/types/api.types"
import type { FinanceBalanceSheet } from "@/src/modules/finance/shared/types/entities.types"
import { FINANCE_POSITION_LIST_QUERY_KEYS } from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import {
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"

export function invalidateFinanceBalanceSheet(queryClient: QueryClient) {
  void queryClient.invalidateQueries({
    queryKey: FINANCE_BALANCE_SHEET_QUERY_KEY,
  })
}

export function invalidateFinancePositions(queryClient: QueryClient) {
  invalidateFinanceBalanceSheet(queryClient)
  void queryClient.invalidateQueries({ queryKey: FINANCE_ANALYTICS_QUERY_KEY })
  void queryClient.invalidateQueries({ queryKey: FINANCE_ACCOUNTS_QUERY_KEY })
  void queryClient.invalidateQueries({ queryKey: FINANCE_CARDS_QUERY_KEY })
  void queryClient.invalidateQueries({
    queryKey: FINANCE_SAVINGS_GOALS_QUERY_KEY,
  })
  void queryClient.invalidateQueries({
    queryKey: FINANCE_TRANSACTIONS_QUERY_KEY,
  })
}

/** Igual que `invalidateFinancePositions`, pero sin tocar un detalle de movimiento. */
export function invalidateFinancePositionLists(queryClient: QueryClient) {
  for (const listQuery of FINANCE_POSITION_LIST_QUERY_KEYS) {
    void queryClient.invalidateQueries(listQuery)
  }
}

export function useBalanceSheet(enabled: boolean) {
  return useQuery({
    queryKey: FINANCE_BALANCE_SHEET_QUERY_KEY,
    queryFn: () =>
      apiGet<FinanceBalanceSheet>(API_ENDPOINTS.FINANCE.BALANCE_SHEET),
    enabled,
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status === 400) {
        return false
      }
      return failureCount < 2
    },
  })
}

export function useInvalidateFinanceBalanceSheet() {
  const queryClient = useQueryClient()
  return () => invalidateFinanceBalanceSheet(queryClient)
}
