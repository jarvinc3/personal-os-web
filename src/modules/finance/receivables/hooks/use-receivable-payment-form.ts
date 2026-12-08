"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo } from "react"
import { useForm, useWatch } from "react-hook-form"

import { useReceivablePaymentExcess } from "@/src/modules/finance/receivables/hooks/use-receivable-payment-excess"
import {
  receivablePaymentSchema,
  type ReceivablePaymentFormValues,
} from "@/src/modules/finance/receivables/lib/receivable-payment-form"
import { useDiscardChanges } from "@/src/modules/finance/shared/hooks/forms/use-discard-changes"
import { useRecordReceivablePayment } from "@/src/modules/finance/shared/hooks/planning/use-receivables"
import { todayDateInput } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { buildReceivablePaymentBody } from "@/src/modules/finance/shared/lib/planning/planning-payloads"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"

const EMPTY_FORM: ReceivablePaymentFormValues = {
  amount: "",
  accountId: "",
  paidAt: "",
}

type ReceivablePaymentFormInput = {
  open: boolean
  receivableId: string | null
  outstanding: number | undefined
  currency: string | undefined
  receivables: FinanceReceivable[]
  onOpenChange: (open: boolean) => void
}

export function useReceivablePaymentForm({
  open,
  receivableId,
  outstanding,
  currency,
  receivables,
  onOpenChange,
}: ReceivablePaymentFormInput) {
  const createMutation = useRecordReceivablePayment()
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    trigger,
    formState: { errors, isDirty },
  } = useForm<ReceivablePaymentFormValues>({
    resolver: zodResolver(receivablePaymentSchema),
    defaultValues: EMPTY_FORM,
  })
  const { requestOpenChange, discardChangesDialog } = useDiscardChanges({
    isDirty,
    onOpenChange,
  })
  const amount = useWatch({ control, name: "amount" })
  const excess = useReceivablePaymentExcess({
    amount,
    outstanding,
    receivableId,
    currency,
    receivables,
  })

  useEffect(() => {
    if (open) {
      reset({ ...EMPTY_FORM, paidAt: todayDateInput() })
    }
  }, [open, reset])

  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const submit = submitForm(async (values) => {
    if (!receivableId) {
      return
    }
    const payload = buildReceivablePaymentBody({
      ...values,
      ...(excess.handling ? { excessHandling: excess.handling } : {}),
      ...(excess.targetReceivableId
        ? { targetReceivableId: excess.targetReceivableId }
        : {}),
    })
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }
    try {
      await createMutation.mutateAsync({ receivableId, body: payload.body })
      appToast.success({ text1: "Cobro registrado" })
      excess.clear()
      onOpenChange(false)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  function handleOpenChange(next: boolean): void {
    if (!next) {
      excess.clear()
    }
    requestOpenChange(next)
  }

  return {
    control,
    trigger,
    errors,
    excess,
    submit,
    handleOpenChange,
    setAmount: (next: string) =>
      setValue("amount", next, { shouldValidate: true }),
    setAccount: (accountId: string) =>
      setValue("accountId", accountId, { shouldValidate: true }),
    isPending: createMutation.isPending,
    discardChangesDialog,
  }
}
