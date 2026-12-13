"use client"

import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { useRecordDeletion } from "@/src/modules/finance/shared/hooks/deletion/use-record-deletion"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"
import {
  useDeleteTransaction,
  useMarkNotDuplicate,
  useMergeTransaction,
  useRestoreTransaction,
} from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import { useUnlinkTransaction } from "@/src/modules/finance/shared/hooks/transactions/use-transaction-link"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import {
  FINANCE_POSITION_LIST_QUERY_KEYS,
  transactionDetailQueryKey,
} from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type TransactionResolutionOptions = {
  transaction: FinanceTransaction | undefined
  onDeleted: () => void
}

export type TransactionResolutionActions = {
  onMerge: () => Promise<void>
  onNotDuplicate: () => Promise<void>
  onUnlink: () => Promise<void>
  onDelete: () => void
  permanentDialog: RecordRemovalDialog
  pending: {
    merging: boolean
    markingNotDuplicate: boolean
    unlinking: boolean
    deleting: boolean
  }
}

export function useTransactionResolutionActions({
  transaction,
  onDeleted,
}: TransactionResolutionOptions): TransactionResolutionActions {
  const router = useRouter()
  const queryClient = useQueryClient()
  const mergeMutation = useMergeTransaction()
  const notDuplicateMutation = useMarkNotDuplicate()
  const unlinkMutation = useUnlinkTransaction()
  const deleteMutation = useDeleteTransaction()
  const restoreMutation = useRestoreTransaction()
  const deletion = useRecordDeletion({
    closeDeleteDialog: onDeleted,
    deleteRecord: async (permanent) => {
      if (!transaction) {
        throw new Error("No hay movimiento que eliminar")
      }
      await deleteMutation.mutateAsync({ id: transaction.id, permanent })
      return transaction
    },
    onDeleted: async (deletedTransaction, permanent) => {
      onDeleted()
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [transactionDetailQueryKey(deletedTransaction.id)],
        listKeys: FINANCE_POSITION_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financeTransactions,
      })
      if (permanent) {
        appToast.success({ text1: "Movimiento eliminado" })
        return
      }
      showUndoToast("Movimiento eliminado", () =>
        restoreMutation.mutate(deletedTransaction.id, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    },
    onError: (error) => appToast.error({ text1: financeErrorMessage(error) }),
  })

  async function onMerge() {
    if (!transaction?.possibleDuplicateOfId) {
      return
    }
    try {
      await mergeMutation.mutateAsync({
        id: transaction.id,
        intoId: transaction.possibleDuplicateOfId,
      })
      appToast.success({ text1: "Movimientos unidos" })
      router.back()
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onNotDuplicate() {
    if (!transaction) {
      return
    }
    try {
      await notDuplicateMutation.mutateAsync(transaction.id)
      appToast.success({ text1: "Marcado como no duplicado" })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onUnlink() {
    if (!transaction) {
      return
    }
    try {
      await unlinkMutation.mutateAsync(transaction.id)
      appToast.success({ text1: "Vínculo quitado" })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return {
    onMerge,
    onNotDuplicate,
    onUnlink,
    onDelete: deletion.confirmDelete,
    permanentDialog: deletion.permanentDialog,
    pending: {
      merging: mergeMutation.isPending,
      markingNotDuplicate: notDuplicateMutation.isPending,
      unlinking: unlinkMutation.isPending,
      deleting: deleteMutation.isPending,
    },
  }
}
