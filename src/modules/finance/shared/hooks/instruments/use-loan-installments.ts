"use client"

import { apiGet } from "@/src/config/api-client"
import { useInfiniteFinanceList } from "@/src/modules/finance/shared/hooks/query/use-infinite-finance-list"
import { FINANCE_LIST_PAGE_SIZE } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import {
  loanInstallmentsQueryKey,
  loanScheduleQueryKey,
} from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import { asFinanceArray } from "@/src/modules/finance/shared/lib/planning/planning-lists"
import { type FinancePaginated } from "@/src/modules/finance/shared/types/api.types"
import type { FinanceLoanInstallment } from "@/src/modules/finance/shared/types/entities.types"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { useQuery } from "@tanstack/react-query"

export function useLoanInstallments(enabled: boolean, loanId: string | null) {
  return useInfiniteFinanceList<FinancePaginated<FinanceLoanInstallment>>({
    queryKey: loanInstallmentsQueryKey(loanId),
    endpoint: API_ENDPOINTS.FINANCE.LOAN_INSTALLMENTS(loanId ?? ""),
    params: { limit: FINANCE_LIST_PAGE_SIZE },
    enabled: enabled && Boolean(loanId),
  })
}

/** Whole instalment projection, unpaginated; used by the amortization sheet. */
export function useLoanSchedule(enabled: boolean, loanId: string | null) {
  return useQuery({
    queryKey: loanScheduleQueryKey(loanId),
    queryFn: async () =>
      asFinanceArray<FinanceLoanInstallment>(
        await apiGet(API_ENDPOINTS.FINANCE.LOAN_SCHEDULE(loanId ?? ""))
      ),
    enabled: enabled && Boolean(loanId),
  })
}
