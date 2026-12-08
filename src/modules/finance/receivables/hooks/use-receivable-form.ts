"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo } from "react"
import { useForm, useWatch } from "react-hook-form"

import {
  receivableSchema,
  type ReceivableFormValues,
} from "@/src/modules/finance/receivables/lib/receivable-form"
import { toReceivableFormValues } from "@/src/modules/finance/receivables/lib/receivable-form-values"
import { useDiscardChanges } from "@/src/modules/finance/shared/hooks/forms/use-discard-changes"
import {
  useCreateReceivable,
  useUpdateReceivable,
} from "@/src/modules/finance/shared/hooks/planning/use-receivables"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { buildReceivableBody } from "@/src/modules/finance/shared/lib/planning/planning-payloads"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"

type ReceivableFormInput = {
  open: boolean
  receivable: FinanceReceivable | null
  defaultCurrency: string
  onOpenChange: (open: boolean) => void
}

export function useReceivableForm({
  open,
  receivable,
  defaultCurrency,
  onOpenChange,
}: ReceivableFormInput) {
  const isEdit = Boolean(receivable)
  const createMutation = useCreateReceivable()
  const updateMutation = useUpdateReceivable()
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    trigger,
    formState: { errors, isDirty },
  } = useForm<ReceivableFormValues>({
    resolver: zodResolver(receivableSchema),
    defaultValues: toReceivableFormValues(receivable, defaultCurrency),
  })
  const { requestOpenChange, discardChangesDialog } = useDiscardChanges({
    isDirty,
    onOpenChange,
  })
  const currency = useWatch({ control, name: "currency" })

  useEffect(() => {
    if (open) {
      reset(toReceivableFormValues(receivable, defaultCurrency))
    }
  }, [open, receivable, defaultCurrency, reset])

  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const submit = submitForm(async (values) => {
    const payload = buildReceivableBody(values, { isUpdate: isEdit })
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }
    try {
      if (receivable) {
        await updateMutation.mutateAsync({
          id: receivable.id,
          body: payload.body,
        })
        appToast.success({ text1: "Cobro actualizado" })
      } else {
        await createMutation.mutateAsync(payload.body)
        appToast.success({ text1: "Cobro creado" })
      }
      onOpenChange(false)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  return {
    isEdit,
    control,
    trigger,
    errors,
    currency,
    submit,
    requestOpenChange,
    setCurrency: (next: string) =>
      setValue("currency", next, { shouldValidate: true }),
    isPending: createMutation.isPending || updateMutation.isPending,
    discardChangesDialog,
  }
}
