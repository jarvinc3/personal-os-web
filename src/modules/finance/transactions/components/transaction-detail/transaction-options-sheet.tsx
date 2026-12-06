"use client"

import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { formatTransactionDate } from "@/src/modules/finance/shared/lib/ledger/transactions-query"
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
  onAskConfirmation: (dialog: TransactionDialogName) => void
}

/** Menú de opciones del movimiento; las acciones abren su confirmación. */
export function TransactionOptionsSheet({
  transaction,
  display,
  open,
  onOpenChange,
  onEdit,
  onAskConfirmation,
}: TransactionOptionsSheetProps) {
  const handlers: Record<TransactionDetailAction, () => void> = {
    edit: onEdit,
    confirm: () => onAskConfirmation("confirm"),
    unconfirm: () => onAskConfirmation("unconfirm"),
    reverse: () => onAskConfirmation("reverse"),
    delete: () => onAskConfirmation("delete"),
  }
  const options = transactionDetailOptions(transaction).map((option) => ({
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
