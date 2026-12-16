"use client"

import { useAccountRowSheets } from "@/src/modules/finance/accounts"
import { useCardRowSheets } from "@/src/modules/finance/cards"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useCards } from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

export function useInstitutionDetailSheets(enabled: boolean) {
  const accountsQuery = useAccounts(enabled)
  const cardsQuery = useCards(enabled)
  const options = useSheetParam(FINANCE_SHEET_KEYS.institutionOptions)
  const accountSheets = useAccountRowSheets({
    accounts: accountsQuery.data,
    accountsPending: accountsQuery.isPending,
  })
  const cardSheets = useCardRowSheets({
    cards: cardsQuery.data,
    cardsPending: cardsQuery.isPending,
  })

  return {
    options,
    accountSheets,
    cardSheets,
    accounts: accountsQuery.data ?? [],
  }
}

export type InstitutionDetailSheetParams = ReturnType<
  typeof useInstitutionDetailSheets
>
