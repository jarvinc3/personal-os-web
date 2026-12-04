"use client"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

/** Sheets opened from the account detail. */
export function useAccountDetailSheets() {
  return {
    account: useSheetParam(FINANCE_SHEET_KEYS.account),
    balance: useSheetParam(FINANCE_SHEET_KEYS.accountBalance),
    history: useSheetParam(FINANCE_SHEET_KEYS.accountHistory),
    reconciliation: useSheetParam(FINANCE_SHEET_KEYS.accountReconciliation),
    options: useSheetParam(FINANCE_SHEET_KEYS.cashAccountOptions),
  }
}

export type AccountDetailSheetParams = ReturnType<typeof useAccountDetailSheets>
