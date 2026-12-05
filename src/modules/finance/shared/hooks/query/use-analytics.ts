"use client"

import { ApiError, apiGet } from "@/src/config/api-client"
import type { FinanceDashboardRange } from "@/src/modules/finance/shared/lib/planning/dashboard-period"
import { FINANCE_ANALYTICS_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"
import type {
  FinanceAnalyticsSummary,
  FinanceBudgetStatus,
} from "@/src/modules/finance/shared/types/entities.types"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { useQuery } from "@tanstack/react-query"

/** Analytics views must not retry a 4xx or a 5xx: a 503 from FX would only burst the provider. */
export function shouldRetryAnalyticsQuery(
  failureCount: number,
  error: unknown
): boolean {
  if (error instanceof ApiError && error.status >= 400) {
    return false
  }
  return failureCount < 2
}

function withRange(path: string, range: FinanceDashboardRange): string {
  const params = new URLSearchParams({
    dateFrom: range.dateFrom,
    dateTo: range.dateTo,
  })
  return `${path}?${params.toString()}`
}

export function useAnalyticsSummary(
  enabled: boolean,
  range: FinanceDashboardRange
) {
  return useQuery({
    queryKey: [...FINANCE_ANALYTICS_QUERY_KEY, "summary", range],
    queryFn: () =>
      apiGet<FinanceAnalyticsSummary>(
        withRange(API_ENDPOINTS.FINANCE.ANALYTICS_SUMMARY, range)
      ),
    enabled,
    retry: shouldRetryAnalyticsQuery,
  })
}

export function useBudgetStatus(enabled: boolean) {
  return useQuery({
    queryKey: [...FINANCE_ANALYTICS_QUERY_KEY, "budget-status"],
    queryFn: () =>
      apiGet<FinanceBudgetStatus[]>(
        API_ENDPOINTS.FINANCE.ANALYTICS_BUDGET_STATUS
      ),
    enabled,
    retry: shouldRetryAnalyticsQuery,
  })
}
