"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import { useRecordDeletion } from "@/src/modules/finance/shared/hooks/deletion/use-record-deletion"
import {
  useDeleteTransaction,
  useRestoreTransaction,
} from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import { isTransferTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import {
  transactionDetailOptions,
  transactionRowName,
} from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-options"
import type { TransactionDetailAction } from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import {
  invalidateTransactionBudgets,
  useTransactionRowStatus,
} from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-status"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"

export type TransactionRowActionDialog =
  | { action: "reverse"; transaction: FinanceTransaction }
  | { action: "delete"; transaction: FinanceTransaction }

export type TransactionRowActions = {
  optionsFor: (transaction: FinanceTransaction) => RecordOption[]
  dialog: TransactionRowActionDialog | null
  pending: boolean
  permanentDialog: RecordRemovalDialog
  permanentName: string
  confirmDialog: () => void
  dismissDialog: () => void
}

export function useTransactionRowActions(): TransactionRowActions {
  const router = useRouter()
  const queryClient = useQueryClient()
  const status = useTransactionRowStatus()
  const deleteMutation = useDeleteTransaction()
  const restoreMutation = useRestoreTransaction()
  const [dialog, setDialog] = useState<TransactionRowActionDialog | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<FinanceTransaction | null>(
    null
  )

  const deletion = useRecordDeletion({
    closeDeleteDialog: () => setDialog(null),
    deleteRecord: async (permanent) => {
      if (!deleteTarget) {
        throw new Error("No hay movimiento que eliminar")
      }
      await deleteMutation.mutateAsync({ id: deleteTarget.id, permanent })
      return deleteTarget
    },
    onDeleted: (deleted, permanent) => {
      setDialog(null)
      setDeleteTarget(null)
      invalidateTransactionBudgets(queryClient)
      if (permanent) {
        appToast.success({ text1: "Movimiento eliminado" })
        return
      }
      showUndoToast("Movimiento eliminado", () =>
        restoreMutation.mutate(deleted.id, {
          onSuccess: () => invalidateTransactionBudgets(queryClient),
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    },
    onError: (error) => appToast.error({ text1: financeErrorMessage(error) }),
  })

  const anyPending = status.anyPending || deleteMutation.isPending
  const pending =
    dialog?.action === "delete"
      ? deleteMutation.isPending
      : dialog?.action === "reverse"
        ? status.reversePending
        : false

  function optionsFor(transaction: FinanceTransaction): RecordOption[] {
    const handlers: Record<TransactionDetailAction, () => void> = {
      edit: () =>
        router.push(
          isTransferTransaction(transaction)
            ? APP_ROUTES.app.financeTransferEdit(transaction.id)
            : APP_ROUTES.app.financeTransactionEdit(transaction.id)
        ),
      confirm: () => void status.runStatus(transaction, "confirm"),
      unconfirm: () => void status.runStatus(transaction, "unconfirm"),
      reverse: () => setDialog({ action: "reverse", transaction }),
      delete: () => {
        setDeleteTarget(transaction)
        setDialog({ action: "delete", transaction })
      },
    }
    return transactionDetailOptions(transaction).map((option) => ({
      ...option,
      disabled: anyPending,
      onPress: handlers[option.id],
    }))
  }

  function confirmDialog() {
    if (!dialog) {
      return
    }
    if (dialog.action === "reverse") {
      setDialog(null)
      void status.runStatus(dialog.transaction, "reverse")
      return
    }
    deletion.confirmDelete()
  }

  function dismissDialog() {
    if (dialog?.action === "delete") {
      setDeleteTarget(null)
    }
    setDialog(null)
  }

  return {
    optionsFor,
    dialog,
    pending,
    permanentDialog: deletion.permanentDialog,
    permanentName: deleteTarget
      ? transactionRowName(deleteTarget)
      : "Movimiento",
    confirmDialog,
    dismissDialog,
  }
}
