"use client"

import { useInfiniteFinanceList } from "@/src/modules/finance/shared/hooks/query/use-infinite-finance-list"
import { type FinancePaginated } from "@/src/modules/finance/shared/types/api.types"
import { instrumentHistoryQueryKey } from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import type { FinanceInstrumentHistoryItem } from "@/src/modules/finance/shared/types/entities.types"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"

export const FINANCE_INSTRUMENT_HISTORY_PAGE_SIZE = 20

export type InstrumentHistoryTarget =
  { kind: "account"; id: string } | { kind: "card"; id: string }

function historyPath(target: InstrumentHistoryTarget): string {
  return target.kind === "account"
    ? API_ENDPOINTS.FINANCE.ACCOUNT_HISTORY(target.id)
    : API_ENDPOINTS.FINANCE.CARD_HISTORY(target.id)
}

export function useInstrumentHistory(
  enabled: boolean,
  target: InstrumentHistoryTarget
) {
  return useInfiniteFinanceList<FinancePaginated<FinanceInstrumentHistoryItem>>(
    {
      queryKey: instrumentHistoryQueryKey(target),
      endpoint: historyPath(target),
      params: { limit: FINANCE_INSTRUMENT_HISTORY_PAGE_SIZE },
      enabled,
    }
  )
}
