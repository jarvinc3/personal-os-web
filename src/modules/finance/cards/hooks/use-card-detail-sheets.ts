"use client"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

/** Sheets opened from the card detail. */
export function useCardDetailSheets() {
  return {
    balance: useSheetParam(FINANCE_SHEET_KEYS.cardBalance),
    payment: useSheetParam(FINANCE_SHEET_KEYS.cardPayment),
    history: useSheetParam(FINANCE_SHEET_KEYS.cardHistory),
    reconciliation: useSheetParam(FINANCE_SHEET_KEYS.cardReconciliation),
    options: useSheetParam(FINANCE_SHEET_KEYS.cardOptions),
  }
}

export type CardDetailSheetParams = ReturnType<typeof useCardDetailSheets>
