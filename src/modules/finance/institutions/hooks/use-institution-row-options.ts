"use client"

import { useRouter } from "next/navigation"

import {
  buildAccountDetailOptions,
  type useAccountRemoval,
} from "@/src/modules/finance/accounts"
import {
  buildCardDetailOptions,
  type useCardRemoval,
} from "@/src/modules/finance/cards"
import type { InstitutionDetailSheetParams } from "@/src/modules/finance/institutions/hooks/use-institution-detail-sheets"
import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import type {
  FinanceAccount,
  FinanceCard,
} from "@/src/modules/finance/shared/types/entities.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

type InstitutionRowOptionsInput = {
  sheets: InstitutionDetailSheetParams
  accountRemoval: ReturnType<typeof useAccountRemoval>
  cardRemoval: ReturnType<typeof useCardRemoval>
}

export function useInstitutionRowOptions({
  sheets,
  accountRemoval,
  cardRemoval,
}: InstitutionRowOptionsInput) {
  const router = useRouter()

  function accountOptions(account: FinanceAccount): RecordOption[] {
    return buildAccountDetailOptions({
      busy: accountRemoval.busy,
      actions: {
        onEdit: () => sheets.accountSheets.account.setOpen(true, account.id),
        onAdjustBalance: () =>
          sheets.accountSheets.accountBalance.setOpen(true, account.id),
        onReconcile: () =>
          sheets.accountSheets.accountReconciliation.setOpen(true, account.id),
        onHistory: () =>
          sheets.accountSheets.accountHistory.setOpen(true, account.id),
        onArchive: () => void accountRemoval.archiveNow(account),
        onDelete: () => accountRemoval.requestDelete(account),
      },
    })
  }

  function cardOptions(card: FinanceCard): RecordOption[] {
    return buildCardDetailOptions({
      isCredit: card.type === "CREDIT",
      busy: cardRemoval.busy,
      actions: {
        onPay: () => sheets.cardSheets.cardPayment.setOpen(true, card.id),
        onReconcile: () =>
          sheets.cardSheets.cardReconciliation.setOpen(true, card.id),
        onEdit: () => router.push(APP_ROUTES.app.financeCardEdit(card.id)),
        onAdjustBalance: () =>
          sheets.cardSheets.cardBalance.setOpen(true, card.id),
        onHistory: () => sheets.cardSheets.cardHistory.setOpen(true, card.id),
        onArchive: () => void cardRemoval.archiveNow(card),
        onDelete: () => cardRemoval.requestDelete(card),
      },
    })
  }

  return { accountOptions, cardOptions }
}
