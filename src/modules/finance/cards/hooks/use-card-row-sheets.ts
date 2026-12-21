"use client"

import { useSearchParams } from "next/navigation"

import { RECONCILIATION_CURRENCY_QUERY_KEY } from "@/src/modules/finance/reconciliation"
import { useSheetListEntity } from "@/src/modules/finance/shared/hooks/forms/use-sheet-entity"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

type CardRowSheetsInput = {
  cards: readonly FinanceCard[] | undefined
  cardsPending: boolean
}

export function useCardRowSheets({ cards, cardsPending }: CardRowSheetsInput) {
  const searchParams = useSearchParams()
  const cardBalance = useSheetParam(FINANCE_SHEET_KEYS.cardBalance)
  const cardPayment = useSheetParam(FINANCE_SHEET_KEYS.cardPayment)
  const cardHistory = useSheetParam(FINANCE_SHEET_KEYS.cardHistory)
  const cardReconciliation = useSheetParam(
    FINANCE_SHEET_KEYS.cardReconciliation,
    {
      clearParams: [RECONCILIATION_CURRENCY_QUERY_KEY],
      clearOnOpen: [RECONCILIATION_CURRENCY_QUERY_KEY],
    }
  )
  const balancingCard = useSheetListEntity(
    cardBalance.open,
    cardBalance.sheetId,
    cards,
    cardsPending,
    cardBalance.setOpen,
    true
  )
  const payingCard = useSheetListEntity(
    cardPayment.open,
    cardPayment.sheetId,
    cards,
    cardsPending,
    cardPayment.setOpen,
    true
  )
  const historyCard = useSheetListEntity(
    cardHistory.open,
    cardHistory.sheetId,
    cards,
    cardsPending,
    cardHistory.setOpen,
    true
  )
  const reconcilingCard = useSheetListEntity(
    cardReconciliation.open,
    cardReconciliation.sheetId,
    cards,
    cardsPending,
    cardReconciliation.setOpen,
    true
  )

  return {
    cardBalance,
    cardPayment,
    cardHistory,
    cardReconciliation,
    reconciliationCurrency: cardReconciliation.open
      ? searchParams.get(RECONCILIATION_CURRENCY_QUERY_KEY)
      : null,
    balancingCard,
    payingCard,
    historyCard,
    reconcilingCard,
  }
}

export type CardRowSheetsState = ReturnType<typeof useCardRowSheets>
