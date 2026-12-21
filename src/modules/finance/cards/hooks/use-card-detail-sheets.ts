"use client"

import { useSearchParams } from "next/navigation"

import { RECONCILIATION_CURRENCY_QUERY_KEY } from "@/src/modules/finance/reconciliation"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

export function useCardDetailSheets() {
  const searchParams = useSearchParams()
  const reconciliation = useSheetParam(FINANCE_SHEET_KEYS.cardReconciliation, {
    clearParams: [RECONCILIATION_CURRENCY_QUERY_KEY],
    clearOnOpen: [RECONCILIATION_CURRENCY_QUERY_KEY],
  })

  return {
    balance: useSheetParam(FINANCE_SHEET_KEYS.cardBalance),
    payment: useSheetParam(FINANCE_SHEET_KEYS.cardPayment),
    history: useSheetParam(FINANCE_SHEET_KEYS.cardHistory),
    reconciliation,
    reconciliationCurrency: reconciliation.open
      ? searchParams.get(RECONCILIATION_CURRENCY_QUERY_KEY)
      : null,
    options: useSheetParam(FINANCE_SHEET_KEYS.cardOptions),
  }
}

export type CardDetailSheetParams = ReturnType<typeof useCardDetailSheets>
