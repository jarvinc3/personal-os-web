"use client"

import { useState } from "react"

import {
  useConfirmTransaction,
  useConfirmTransfer,
  useDeleteTransaction,
  useReverseTransaction,
  useReverseTransfer,
  useUnconfirmTransaction,
  useUnconfirmTransfer,
} from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import { isTransferTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-predicates"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import type { TransactionSelectionMode } from "@/src/modules/finance/transactions/hooks/use-transaction-selection"
import {
  bulkActionAvailability,
  bulkActionDoneLabel,
  bulkActionFailureLabel,
  bulkActionNeedsConfirmation,
  bulkFailureNames,
  transactionBulkLabel,
  type BulkActionAvailability,
  type ConfirmedBulkAction,
  type TransactionBulkAction,
} from "@/src/modules/finance/transactions/lib/transaction/selection/transaction-bulk-actions"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type TransactionBulkActionsInput = {
  selected: readonly FinanceTransaction[]
  selection: TransactionSelectionMode
}

export type TransactionBulkActions = {
  /** Qué acciones acepta la selección completa ahora mismo. */
  availability: BulkActionAvailability
  /** La acción que corre, o null; mientras no sea null todo queda deshabilitado. */
  runningAction: TransactionBulkAction | null
  /** La acción que espera confirmación en el `AlertDialog`. */
  dialogAction: ConfirmedBulkAction | null
  request: (action: TransactionBulkAction) => void
  confirmPending: () => Promise<void>
  dismissDialog: () => void
}

/**
 * Corre la acción elegida sobre cada movimiento con su propia llamada. Si una
 * falla, se avisa cuál y las demás quedan aplicadas: solo los que fallaron
 * siguen en la selección. Toda la tanda se anuncia ocupada hasta que termina la
 * última llamada, no solo mientras corre la de un movimiento.
 */
export function useTransactionBulkActions({
  selected,
  selection,
}: TransactionBulkActionsInput): TransactionBulkActions {
  const [runningAction, setRunningAction] =
    useState<TransactionBulkAction | null>(null)
  const [dialogAction, setDialogAction] = useState<ConfirmedBulkAction | null>(
    null
  )

  const confirmTransaction = useConfirmTransaction()
  const confirmTransfer = useConfirmTransfer()
  const unconfirmTransaction = useUnconfirmTransaction()
  const unconfirmTransfer = useUnconfirmTransfer()
  const reverseTransaction = useReverseTransaction()
  const reverseTransfer = useReverseTransfer()
  const deleteTransaction = useDeleteTransaction()

  async function applyTo(
    transaction: FinanceTransaction,
    action: TransactionBulkAction
  ) {
    if (action === "delete") {
      await deleteTransaction.mutateAsync({
        id: transaction.id,
        permanent: false,
      })
      return
    }
    const isTransfer = isTransferTransaction(transaction)
    if (action === "confirm") {
      await (isTransfer
        ? confirmTransfer.mutateAsync(transaction.id)
        : confirmTransaction.mutateAsync(transaction.id))
      return
    }
    if (action === "unconfirm") {
      await (isTransfer
        ? unconfirmTransfer.mutateAsync(transaction.id)
        : unconfirmTransaction.mutateAsync(transaction.id))
      return
    }
    await (isTransfer
      ? reverseTransfer.mutateAsync(transaction.id)
      : reverseTransaction.mutateAsync(transaction.id))
  }

  async function run(action: TransactionBulkAction) {
    // La lista pudo recargarse y dejar la selección sin movimientos cargados.
    if (selected.length === 0) {
      return
    }
    const failed: FinanceTransaction[] = []
    let firstError: unknown = null
    setRunningAction(action)
    try {
      for (const transaction of selected) {
        try {
          await applyTo(transaction, action)
        } catch (error) {
          failed.push(transaction)
          firstError ??= error
        }
      }
    } finally {
      setRunningAction(null)
    }

    const applied = selected.length - failed.length
    if (failed.length === 0) {
      appToast.success({ text1: bulkActionDoneLabel(action, applied) })
      selection.exit()
      return
    }
    if (applied > 0) {
      appToast.success({ text1: bulkActionDoneLabel(action, applied) })
    }
    appToast.error({
      text1: bulkActionFailureLabel(action, failed.length),
      text2: `${bulkFailureNames(failed.map(transactionBulkLabel))}. ${financeErrorMessage(firstError)}`,
    })
    selection.selectMany(failed.map((transaction) => transaction.id))
  }

  function request(action: TransactionBulkAction) {
    if (runningAction) {
      return
    }
    if (bulkActionNeedsConfirmation(action)) {
      setDialogAction(action)
      return
    }
    void run(action)
  }

  async function confirmPending() {
    const action = dialogAction
    if (!action) {
      return
    }
    await run(action)
    setDialogAction(null)
  }

  return {
    availability: bulkActionAvailability(selected),
    runningAction,
    dialogAction,
    request,
    confirmPending,
    dismissDialog: () => setDialogAction(null),
  }
}
