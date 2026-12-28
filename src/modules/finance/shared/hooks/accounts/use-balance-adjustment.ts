"use client"

import { apiPost } from "@/src/config/api-client"
import { invalidateFinancePositions } from "./use-balance-sheet"
import type {
  FinanceInvestmentAdjustmentKind,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  FINANCE_INSTRUMENT_HISTORY_QUERY_KEY,
  FINANCE_SAVINGS_GOAL_CONTRIBUTIONS_QUERY_KEY,
} from "@/src/modules/finance/shared/types/api.types"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { useMutation, useQueryClient } from "@tanstack/react-query"

export type AdjustBalanceBody =
  | {
      accountId: string
      balance: number
      kind?: FinanceInvestmentAdjustmentKind
    }
  | { cardId: string; currency: string; balance: number }

type AdjustBalanceResult = {
  adjusted: boolean
  balance: number
  transaction: FinanceTransaction | null
}

export function useAdjustBalance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: AdjustBalanceBody) =>
      apiPost<AdjustBalanceResult>(
        API_ENDPOINTS.FINANCE.BALANCE_ADJUSTMENT,
        body
      ),
    onSuccess: () => {
      invalidateFinancePositions(queryClient)
      void queryClient.invalidateQueries({
        queryKey: FINANCE_SAVINGS_GOAL_CONTRIBUTIONS_QUERY_KEY,
      })
      void queryClient.invalidateQueries({
        queryKey: FINANCE_INSTRUMENT_HISTORY_QUERY_KEY,
      })
    },
  })
}
