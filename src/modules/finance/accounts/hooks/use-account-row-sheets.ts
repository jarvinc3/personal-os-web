"use client"

import { useSheetListEntity } from "@/src/modules/finance/shared/hooks/forms/use-sheet-entity"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

type AccountRowSheetsInput = {
  accounts: readonly FinanceAccount[] | undefined
  accountsPending: boolean
}

export function useAccountRowSheets({
  accounts,
  accountsPending,
}: AccountRowSheetsInput) {
  const account = useSheetParam(FINANCE_SHEET_KEYS.account)
  const accountBalance = useSheetParam(FINANCE_SHEET_KEYS.accountBalance)
  const accountHistory = useSheetParam(FINANCE_SHEET_KEYS.accountHistory)
  const accountReconciliation = useSheetParam(
    FINANCE_SHEET_KEYS.accountReconciliation
  )
  const editingAccount = useSheetListEntity(
    account.open,
    account.sheetId,
    accounts,
    accountsPending,
    account.setOpen
  )
  const balancingAccount = useSheetListEntity(
    accountBalance.open,
    accountBalance.sheetId,
    accounts,
    accountsPending,
    accountBalance.setOpen,
    true
  )
  const historyAccount = useSheetListEntity(
    accountHistory.open,
    accountHistory.sheetId,
    accounts,
    accountsPending,
    accountHistory.setOpen,
    true
  )
  const reconcilingAccount = useSheetListEntity(
    accountReconciliation.open,
    accountReconciliation.sheetId,
    accounts,
    accountsPending,
    accountReconciliation.setOpen,
    true
  )

  return {
    account,
    accountBalance,
    accountHistory,
    accountReconciliation,
    editingAccount,
    balancingAccount,
    historyAccount,
    reconcilingAccount,
  }
}

export type AccountRowSheetsState = ReturnType<typeof useAccountRowSheets>
