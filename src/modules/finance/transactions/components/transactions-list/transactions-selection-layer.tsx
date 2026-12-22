"use client"

import { TransactionBulkActionDialog } from "@/src/modules/finance/transactions/components/transactions-list/transaction-bulk-action-dialog"
import type { TransactionBulkActions } from "@/src/modules/finance/transactions/hooks/use-transaction-bulk-actions"

type TransactionsSelectionLayerProps = {
  bulk: TransactionBulkActions
  /** Cuántos movimientos elegidos encontró la lista. */
  count: number
}

/**
 * El diálogo que confirma una acción en lote. Las acciones y la salida viven
 * en el tab bar de la vista; esta capa solo pide confirmación cuando toca.
 */
export function TransactionsSelectionLayer({
  bulk,
  count,
}: TransactionsSelectionLayerProps) {
  const running = bulk.runningAction !== null

  return (
    <TransactionBulkActionDialog
      action={bulk.dialogAction}
      count={count}
      running={running}
      onConfirm={() => {
        void bulk.confirmPending()
      }}
      onDismiss={bulk.dismissDialog}
    />
  )
}
