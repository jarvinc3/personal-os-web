"use client"

import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"

import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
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
} from "@/src/modules/finance/shared/lib/ledger/delete-query-keys"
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
  onDelete: () => Promise<void>
  pending: {
    merging: boolean
    markingNotDuplicate: boolean
    unlinking: boolean
    deleting: boolean
  }
}

/**
 * Resolver el movimiento: unir un duplicado, marcarlo como no duplicado,
 * quitarle el vínculo o eliminarlo con opción de deshacer.
 */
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

  async function onDelete() {
    if (!transaction) {
      return
    }
    const transactionId = transaction.id
    try {
      await deleteMutation.mutateAsync(transactionId)
      onDeleted()
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [transactionDetailQueryKey(transactionId)],
        listKeys: FINANCE_POSITION_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financeTransactions,
      })
      showUndoToast("Movimiento eliminado", () =>
        restoreMutation.mutate(transactionId, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return {
    onMerge,
    onNotDuplicate,
    onUnlink,
    onDelete,
    pending: {
      merging: mergeMutation.isPending,
      markingNotDuplicate: notDuplicateMutation.isPending,
      unlinking: unlinkMutation.isPending,
      deleting: deleteMutation.isPending,
    },
  }
}
