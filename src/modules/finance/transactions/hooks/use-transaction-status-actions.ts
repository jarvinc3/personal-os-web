"use client"

import {
  useConfirmTransaction,
  useConfirmTransfer,
  useReverseTransaction,
  useReverseTransfer,
  useUnconfirmTransaction,
  useUnconfirmTransfer,
} from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { isTransferTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { transferStatusCopy } from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

export type TransactionStatusActions = {
  onConfirm: () => Promise<void>
  onUnconfirm: () => Promise<void>
  onReverse: () => Promise<void>
  pending: {
    confirming: boolean
    unconfirming: boolean
    reversing: boolean
  }
}

export function useTransactionStatusActions(
  transaction: FinanceTransaction | undefined
): TransactionStatusActions {
  const confirmMutation = useConfirmTransaction()
  const confirmTransferMutation = useConfirmTransfer()
  const unconfirmMutation = useUnconfirmTransaction()
  const unconfirmTransferMutation = useUnconfirmTransfer()
  const reverseMutation = useReverseTransaction()
  const reverseTransferMutation = useReverseTransfer()

  async function onConfirm() {
    if (!transaction) {
      return
    }
    const isTransfer = isTransferTransaction(transaction)
    try {
      await (isTransfer
        ? confirmTransferMutation.mutateAsync(transaction.id)
        : confirmMutation.mutateAsync(transaction.id))
      appToast.success({
        text1: isTransfer
          ? transferStatusCopy(transaction).confirmed
          : "Movimiento confirmado",
      })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onUnconfirm() {
    if (!transaction) {
      return
    }
    const isTransfer = isTransferTransaction(transaction)
    try {
      await (isTransfer
        ? unconfirmTransferMutation.mutateAsync(transaction.id)
        : unconfirmMutation.mutateAsync(transaction.id))
      appToast.success({
        text1: isTransfer
          ? transferStatusCopy(transaction).unlocked
          : "Movimiento desbloqueado para editar",
      })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onReverse() {
    if (!transaction) {
      return
    }
    const isTransfer = isTransferTransaction(transaction)
    try {
      await (isTransfer
        ? reverseTransferMutation.mutateAsync(transaction.id)
        : reverseMutation.mutateAsync(transaction.id))
      appToast.success({
        text1: isTransfer
          ? transferStatusCopy(transaction).reversed
          : "Movimiento reversado",
      })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return {
    onConfirm,
    onUnconfirm,
    onReverse,
    pending: {
      confirming:
        confirmMutation.isPending || confirmTransferMutation.isPending,
      unconfirming:
        unconfirmMutation.isPending || unconfirmTransferMutation.isPending,
      reversing: reverseMutation.isPending || reverseTransferMutation.isPending,
    },
  }
}
