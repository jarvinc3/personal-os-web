"use client"

import { useMemo } from "react"
import type { UseFormHandleSubmit, UseFormSetValue } from "react-hook-form"

import { useCreateCategory } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import {
  useCreateBudget,
  useUpdateBudget,
} from "@/src/modules/finance/shared/hooks/planning/use-budgets"
import { buildCreateBudgetBody } from "@/src/modules/finance/shared/lib/planning/budget-payloads"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceBudget } from "@/src/modules/finance/shared/types/entities.types"
import type { BudgetFormValues } from "@/src/modules/finance/budgets/lib/budget-form"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"

export function useBudgetSheetSubmit({
  budget,
  onOpenChange,
  handleSubmit,
  categoryIds,
  setValue,
  closeCategoryPicker,
}: {
  budget: FinanceBudget | null
  onOpenChange: (open: boolean) => void
  handleSubmit: UseFormHandleSubmit<BudgetFormValues>
  categoryIds: string[]
  setValue: UseFormSetValue<BudgetFormValues>
  closeCategoryPicker: (open: boolean) => void
}) {
  const createMutation = useCreateBudget()
  const updateMutation = useUpdateBudget()
  const createCategory = useCreateCategory()
  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const onSubmit = submitForm(async (values) => {
    const payload = buildCreateBudgetBody(values)
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }
    try {
      if (budget) {
        await updateMutation.mutateAsync({ id: budget.id, body: payload.body })
        appToast.success({ text1: "Presupuesto actualizado" })
      } else {
        await createMutation.mutateAsync(payload.body)
        appToast.success({ text1: "Presupuesto creado" })
      }
      onOpenChange(false)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  async function addBudgetCategory(name: string): Promise<void> {
    try {
      const created = await createCategory.mutateAsync({
        name,
        type: "EXPENSE",
      })
      setValue("categoryIds", [...categoryIds, created.id], {
        shouldValidate: true,
      })
      closeCategoryPicker(false)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return {
    onSubmit,
    addBudgetCategory,
    isPending: createMutation.isPending || updateMutation.isPending,
  }
}
