"use client"

import { TransactionBulkActionDialog } from "@/src/modules/finance/transactions/components/transactions-list/transaction-bulk-action-dialog"
import { TransactionSelectionBar } from "@/src/modules/finance/transactions/components/transactions-list/transactions-selection-bar"
import type { TransactionBulkActions } from "@/src/modules/finance/transactions/hooks/use-transaction-bulk-actions"
import type { TransactionSelectionMode } from "@/src/modules/finance/transactions/hooks/use-transaction-selection"

type TransactionsSelectionLayerProps = {
  selection: TransactionSelectionMode
  bulk: TransactionBulkActions
  /** Cuántos movimientos elegidos encontró la lista. */
  count: number
}

/**
 * La selección de la lista: la barra con las cuatro acciones y el diálogo que
 * confirma una tanda. Se monta al final del contenido de la pantalla.
 */
export function TransactionsSelectionLayer({
  selection,
  bulk,
  count,
}: TransactionsSelectionLayerProps) {
  const running = bulk.runningAction !== null

  return (
    <>
      {selection.active ? (
        <TransactionSelectionBar
          count={count}
          availability={bulk.availability}
          running={running}
          onRequest={bulk.request}
          onClear={selection.exit}
        />
      ) : null}

      <TransactionBulkActionDialog
        action={bulk.dialogAction}
        count={count}
        running={running}
        onConfirm={() => {
          void bulk.confirmPending()
        }}
        onDismiss={bulk.dismissDialog}
      />
    </>
  )
}
