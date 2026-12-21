"use client"

import { useQueryClient, type QueryClient } from "@tanstack/react-query"

import {
  useConfirmTransaction,
  useConfirmTransfer,
  useUnconfirmTransaction,
  useUnconfirmTransfer,
  useReverseTransaction,
  useReverseTransfer,
} from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import { isTransferTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { FINANCE_BUDGETS_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { transferStatusCopy } from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"

export type TransactionStatusAction = "confirm" | "unconfirm" | "reverse"

export type TransactionRowStatusRunner = {
  runStatus: (
    transaction: FinanceTransaction,
    action: TransactionStatusAction
  ) => Promise<void>
  anyPending: boolean
  reversePending: boolean
}

export function invalidateTransactionBudgets(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: FINANCE_BUDGETS_QUERY_KEY })
}

function statusSuccessText(
  transaction: FinanceTransaction,
  action: TransactionStatusAction
): string {
  if (isTransferTransaction(transaction)) {
    const copy = transferStatusCopy(transaction)
    if (action === "confirm") {
      return copy.confirmed
    }
    if (action === "unconfirm") {
      return copy.pending
    }
    return copy.reversed
  }
  if (action === "confirm") {
    return "Movimiento confirmado"
  }
  if (action === "unconfirm") {
    return "Movimiento marcado como pendiente"
  }
  return "Movimiento reversado"
}

export function useTransactionRowStatus(): TransactionRowStatusRunner {
  const queryClient = useQueryClient()
  const confirmMutation = useConfirmTransaction()
  const confirmTransferMutation = useConfirmTransfer()
  const unconfirmMutation = useUnconfirmTransaction()
  const unconfirmTransferMutation = useUnconfirmTransfer()
  const reverseMutation = useReverseTransaction()
  const reverseTransferMutation = useReverseTransfer()

  async function statusAction(
    transaction: FinanceTransaction,
    action: TransactionStatusAction
  ): Promise<unknown> {
    const transfer = isTransferTransaction(transaction)
    if (action === "confirm") {
      return transfer
        ? confirmTransferMutation.mutateAsync(transaction.id)
        : confirmMutation.mutateAsync(transaction.id)
    }
    if (action === "unconfirm") {
      return transfer
        ? unconfirmTransferMutation.mutateAsync(transaction.id)
        : unconfirmMutation.mutateAsync(transaction.id)
    }
    return transfer
      ? reverseTransferMutation.mutateAsync(transaction.id)
      : reverseMutation.mutateAsync(transaction.id)
  }

  async function runStatus(
    transaction: FinanceTransaction,
    action: TransactionStatusAction
  ): Promise<void> {
    try {
      await statusAction(transaction, action)
      const text = statusSuccessText(transaction, action)
      if (action === "reverse") {
        appToast.success({ text1: text })
      } else {
        const inverse: TransactionStatusAction =
          action === "confirm" ? "unconfirm" : "confirm"
        showUndoToast(text, () => {
          void statusAction(transaction, inverse)
            .then(() => {
              appToast.success({
                text1: statusSuccessText(transaction, inverse),
              })
              invalidateTransactionBudgets(queryClient)
            })
            .catch((error: unknown) =>
              appToast.error({ text1: financeErrorMessage(error) })
            )
        })
      }
      invalidateTransactionBudgets(queryClient)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return {
    runStatus,
    anyPending:
      confirmMutation.isPending ||
      confirmTransferMutation.isPending ||
      unconfirmMutation.isPending ||
      unconfirmTransferMutation.isPending ||
      reverseMutation.isPending ||
      reverseTransferMutation.isPending,
    reversePending:
      reverseMutation.isPending || reverseTransferMutation.isPending,
  }
}
