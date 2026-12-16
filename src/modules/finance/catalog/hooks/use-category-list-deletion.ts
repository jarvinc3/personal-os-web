"use client"

import { useState } from "react"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import {
  useDeleteCategory,
  useRestoreCategory,
} from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useRecordDeletion } from "@/src/modules/finance/shared/hooks/deletion/use-record-deletion"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"

export type CategoryListDeletion = {
  deleteDialog: RecordRemovalDialog
  permanentDeleteDialog: RecordRemovalDialog
  deleteName: string
  isDeleting: boolean
  requestDelete: (category: FinanceCategory) => void
}

export function useCategoryListDeletion(): CategoryListDeletion {
  const deleteCategory = useDeleteCategory()
  const restoreCategory = useRestoreCategory()
  const [deleteTarget, setDeleteTarget] = useState<FinanceCategory | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const deletion = useRecordDeletion({
    closeDeleteDialog: () => setDeleteOpen(false),
    deleteRecord: async (permanent) => {
      if (!deleteTarget) {
        throw new Error("No hay categoría que eliminar")
      }
      await deleteCategory.mutateAsync({ id: deleteTarget.id, permanent })
      return deleteTarget
    },
    onDeleted: (deleted, permanent) => {
      setDeleteOpen(false)
      setDeleteTarget(null)
      if (permanent) {
        appToast.success({ text1: "Categoría eliminada" })
        return
      }
      showUndoToast("Categoría eliminada", () =>
        restoreCategory.mutate(deleted.id, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    },
    onError: (error) => appToast.error({ text1: financeErrorMessage(error) }),
  })

  return {
    deleteDialog: {
      open: deleteOpen,
      onOpenChange: (open) => {
        if (!open && !deleteCategory.isPending) {
          setDeleteOpen(false)
          setDeleteTarget(null)
        }
      },
      pending: deleteCategory.isPending,
      onConfirm: deletion.confirmDelete,
    },
    permanentDeleteDialog: deletion.permanentDialog,
    deleteName: deleteTarget?.name ?? "",
    isDeleting: deleteCategory.isPending,
    requestDelete: (category) => {
      setDeleteTarget(category)
      setDeleteOpen(true)
    },
  }
}
