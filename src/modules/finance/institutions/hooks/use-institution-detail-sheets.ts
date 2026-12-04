"use client"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useAccounts } from "@/src/modules/finance/shared/hooks/use-accounts"
import { useCards } from "@/src/modules/finance/shared/hooks/use-cards"
import { useSheetListEntity } from "@/src/modules/finance/shared/hooks/use-sheet-entity"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

/** Sheets opened from the institution detail, with the record each one edits. */
export function useInstitutionDetailSheets(enabled: boolean) {
  const accountsQuery = useAccounts(enabled)
  const cardsQuery = useCards(enabled)
  const options = useSheetParam(FINANCE_SHEET_KEYS.institutionOptions)
  const account = useSheetParam(FINANCE_SHEET_KEYS.account)
  const cardBalance = useSheetParam(FINANCE_SHEET_KEYS.cardBalance)
  const editingAccount = useSheetListEntity(
    account.open,
    account.sheetId,
    accountsQuery.data,
    accountsQuery.isPending,
    account.setOpen
  )
  const balancingCard = useSheetListEntity(
    cardBalance.open,
    cardBalance.sheetId,
    cardsQuery.data,
    cardsQuery.isPending,
    cardBalance.setOpen,
    true
  )

  return { options, account, cardBalance, editingAccount, balancingCard }
}

export type InstitutionDetailSheetParams = ReturnType<
  typeof useInstitutionDetailSheets
>
