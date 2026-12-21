"use client"

import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { formatTransactionDate } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import type { TransactionDialogName } from "@/src/modules/finance/transactions/components/transaction-detail/dialogs/transaction-detail-dialogs"
import type { TransactionDetailAction } from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import { transactionDetailOptions } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-options"

type TransactionOptionsSheetProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: () => void
  onOpenLink: () => void
  onOpenUnlink: () => void
  onAskConfirmation: (dialog: TransactionDialogName) => void
}

type SheetOptionId = TransactionDetailAction | "planning"

export function TransactionOptionsSheet({
  transaction,
  display,
  open,
  onOpenChange,
  onEdit,
  onOpenLink,
  onOpenUnlink,
  onAskConfirmation,
}: TransactionOptionsSheetProps) {
  const handlers: Record<SheetOptionId, () => void> = {
    edit: onEdit,
    confirm: () => onAskConfirmation("confirm"),
    unconfirm: () => onAskConfirmation("unconfirm"),
    reverse: () => onAskConfirmation("reverse"),
    delete: () => onAskConfirmation("delete"),
    planning: () => {
      if (transaction.planningLink) {
        onOpenUnlink()
        return
      }
      onOpenLink()
    },
  }
  const options = transactionDetailOptions(transaction, {
    includePlanning: true,
  }).map((option) => ({
    ...option,
    onPress: handlers[option.id],
  }))

  return (
    <RecordOptionsSheet
      open={open}
      onOpenChange={onOpenChange}
      description={formatTransactionDate(
        transaction.transactionDate,
        display.locale
      )}
      options={options}
    />
  )
}
