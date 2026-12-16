"use client"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"
import {
  RECEIVABLE_LIST_QUERY_KEYS,
  receivablePaymentsQueryKey,
} from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import {
  useDeleteReceivable,
  useRestoreReceivable,
  useUpdateReceivable,
  useWriteOffReceivable,
} from "@/src/modules/finance/shared/hooks/planning/use-receivables"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"

type ReceivableActionsOptions = {
  receivable?: FinanceReceivable | null
  closeOptions?: () => void
  /** La fila vive en la lista: al eliminar, la pantalla sigue. */
  stayOnPage?: boolean
}

export function useReceivableActions({
  receivable = null,
  closeOptions,
  stayOnPage = false,
}: ReceivableActionsOptions = {}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const deleteReceivable = useDeleteReceivable()
  const restoreReceivable = useRestoreReceivable()
  const updateReceivable = useUpdateReceivable()
  const writeOffReceivable = useWriteOffReceivable()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<FinanceReceivable | null>(
    null
  )
  const deleting = deleteTarget ?? receivable

  async function onWriteOff(target?: FinanceReceivable) {
    const selected = target ?? receivable
    if (!selected) {
      return
    }
    try {
      await writeOffReceivable.mutateAsync({ receivableId: selected.id })
      appToast.success({ text1: "Deuda castigada" })
      closeOptions?.()
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onCancel(target?: FinanceReceivable) {
    const selected = target ?? receivable
    if (!selected) {
      return
    }
    try {
      await updateReceivable.mutateAsync({
        id: selected.id,
        body: { status: "CANCELLED" },
      })
      appToast.success({ text1: "Cobro cancelado" })
      closeOptions?.()
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onDelete() {
    if (!deleting) {
      return
    }
    try {
      const deletedReceivableId = deleting.id
      await deleteReceivable.mutateAsync(deletedReceivableId)
      setDeleteOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: stayOnPage ? () => {} : (href) => router.replace(href),
        detailKeys: [receivablePaymentsQueryKey(deletedReceivableId)],
        listKeys: RECEIVABLE_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financePlanning,
      })
      showUndoToast("Cobro eliminado", () =>
        restoreReceivable.mutate(deletedReceivableId, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  const deleteDialog: RecordRemovalDialog = {
    open: deleteOpen,
    onOpenChange: setDeleteOpen,
    pending: deleteReceivable.isPending,
    onConfirm: onDelete,
  }

  return {
    dialogs: { name: deleting?.debtorName ?? "", deleteDialog },
    requestDelete(target?: FinanceReceivable) {
      if (target) {
        setDeleteTarget(target)
      }
      setDeleteOpen(true)
    },
    onWriteOff,
    onCancel,
    writeOffPending: writeOffReceivable.isPending,
    cancelPending: updateReceivable.isPending,
    deletePending: deleteReceivable.isPending,
  }
}
