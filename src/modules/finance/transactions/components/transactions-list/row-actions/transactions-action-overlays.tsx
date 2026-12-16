"use client"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { TransactionRowActionDialogs } from "@/src/modules/finance/transactions/components/transactions-list/row-actions/transaction-row-action-dialogs"
import type { TransactionRowActions } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"

type TransactionsActionOverlaysProps = {
  rowActions: TransactionRowActions
  display: FinanceMoneyDisplay
}

/** Confirmaciones y borrado permanente de las acciones de los movimientos. */
export function TransactionsActionOverlays({
  rowActions,
  display,
}: TransactionsActionOverlaysProps) {
  return (
    <TransactionRowActionDialogs
      dialog={rowActions.dialog}
      pending={rowActions.pending}
      display={display}
      permanentDialog={rowActions.permanentDialog}
      permanentName={rowActions.permanentName}
      onConfirm={rowActions.confirmDialog}
      onDismiss={rowActions.dismissDialog}
    />
  )
}
