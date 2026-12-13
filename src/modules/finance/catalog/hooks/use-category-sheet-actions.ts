"use client"

import { useMemo, useState } from "react"
import type { UseFormHandleSubmit } from "react-hook-form"

import {
  useCreateCategory,
  useDeleteCategory,
  useRestoreCategory,
  useUpdateCategory,
} from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import {
  buildCreateCategoryBody,
  buildUpdateCategoryBody,
} from "@/src/modules/finance/shared/lib/catalog/catalog-payloads"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { useRecordDeletion } from "@/src/modules/finance/shared/hooks/deletion/use-record-deletion"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import type { CategoryFormValues } from "@/src/modules/finance/catalog/lib/category-form"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"

export function useCategorySheetActions({
  category,
  onOpenChange,
  onSaved,
  handleSubmit,
}: {
  category: FinanceCategory | null
  onOpenChange: (open: boolean) => void
  onSaved: ((category: FinanceCategory) => void) | undefined
  handleSubmit: UseFormHandleSubmit<CategoryFormValues>
}) {
  const createMutation = useCreateCategory()
  const updateMutation = useUpdateCategory()
  const deleteMutation = useDeleteCategory()
  const restoreMutation = useRestoreCategory()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const deletion = useRecordDeletion({
    closeDeleteDialog: () => setConfirmOpen(false),
    deleteRecord: async (permanent) => {
      if (!category) {
        throw new Error("No hay categoría que eliminar")
      }
      await deleteMutation.mutateAsync({ id: category.id, permanent })
      return category
    },
    onDeleted: (deletedCategory, permanent) => {
      onOpenChange(false)
      if (permanent) {
        appToast.success({ text1: "Categoría eliminada" })
        return
      }
      showUndoToast("Categoría eliminada", () =>
        restoreMutation.mutate(deletedCategory.id, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    },
    onError: (error) => appToast.error({ text1: financeErrorMessage(error) }),
  })
  const isPending =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending
  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const onSubmit = submitForm(async (values) => {
    try {
      if (category) {
        const payload = buildUpdateCategoryBody({
          ...values,
          persistedParentId: category.parentId,
        })
        if (!payload.ok) {
          appToast.error({ text1: payload.error })
          return
        }
        const updated = await updateMutation.mutateAsync({
          id: category.id,
          body: payload.body,
        })
        onSaved?.(updated)
        appToast.success({ text1: "Categoría actualizada" })
      } else {
        const payload = buildCreateCategoryBody(values)
        if (!payload.ok) {
          appToast.error({ text1: payload.error })
          return
        }
        const created = await createMutation.mutateAsync(payload.body)
        onSaved?.(created)
        appToast.success({ text1: "Categoría creada" })
      }
      onOpenChange(false)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  return {
    onSubmit,
    onDelete: deletion.confirmDelete,
    confirmOpen,
    setConfirmOpen,
    isPending,
    isDeleting: deleteMutation.isPending,
    permanentDialog: deletion.permanentDialog,
  }
}
