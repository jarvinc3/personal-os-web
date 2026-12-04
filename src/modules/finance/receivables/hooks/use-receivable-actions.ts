"use client"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
import {
  RECEIVABLE_LIST_QUERY_KEYS,
  receivablePaymentsQueryKey,
} from "@/src/modules/finance/shared/lib/delete-query-keys"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/finance-error"
import {
  useDeleteReceivable,
  useRestoreReceivable,
  useUpdateReceivable,
  useWriteOffReceivable,
} from "@/src/modules/finance/shared/hooks/use-receivables"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/app-toast"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"

type ReceivableActionsOptions = {
  receivable: FinanceReceivable | null
  closeOptions: () => void
}

/** Write-off, cancel and delete of a receivable, with their confirmation state. */
export function useReceivableActions({
  receivable,
  closeOptions,
}: ReceivableActionsOptions) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const deleteReceivable = useDeleteReceivable()
  const restoreReceivable = useRestoreReceivable()
  const updateReceivable = useUpdateReceivable()
  const writeOffReceivable = useWriteOffReceivable()
  const [deleteOpen, setDeleteOpen] = useState(false)

  async function onWriteOff() {
    if (!receivable) {
      return
    }
    try {
      await writeOffReceivable.mutateAsync({ receivableId: receivable.id })
      appToast.success({ text1: "Deuda castigada" })
      closeOptions()
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onCancel() {
    if (!receivable) {
      return
    }
    try {
      await updateReceivable.mutateAsync({
        id: receivable.id,
        body: { status: "CANCELLED" },
      })
      appToast.success({ text1: "Cobro cancelado" })
      closeOptions()
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onDelete() {
    if (!receivable) {
      return
    }
    try {
      const deletedReceivableId = receivable.id
      await deleteReceivable.mutateAsync(deletedReceivableId)
      setDeleteOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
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
    dialogs: { name: receivable?.debtorName ?? "", deleteDialog },
    openDelete: () => setDeleteOpen(true),
    onWriteOff,
    onCancel,
    writeOffPending: writeOffReceivable.isPending,
    cancelPending: updateReceivable.isPending,
    deletePending: deleteReceivable.isPending,
  }
}
