"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMemo, useState } from "react"
import { useForm, useWatch } from "react-hook-form"

import {
  buildCreateReceivableShareBody,
  formatSharePendingTotals,
  receivableShareSchema,
  shareSelectionDebtor,
  shareSelectionTotals,
  shareSummaryLines,
  type FinanceReceivableShare,
  type ReceivableShareFormValues,
} from "@/src/modules/finance/receivables/lib/receivable-share"
import { useCreateReceivableShare } from "@/src/modules/finance/shared/hooks/planning/use-receivable-shares"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"

type ReceivableShareInput = {
  receivables: readonly FinanceReceivable[]
  display: FinanceMoneyDisplay
}

export function useReceivableShare({
  receivables,
  display,
}: ReceivableShareInput) {
  const createShare = useCreateReceivableShare()
  const [share, setShare] = useState<FinanceReceivableShare | null>(null)
  const { control, handleSubmit, formState } =
    useForm<ReceivableShareFormValues>({
      resolver: zodResolver(receivableShareSchema),
      mode: "onTouched",
      defaultValues: { debtorName: shareSelectionDebtor(receivables) ?? "" },
    })
  const formValues = useWatch({ control })
  const canGenerate =
    receivables.length > 0 &&
    receivableShareSchema.safeParse(formValues).success &&
    !createShare.isPending
  const lines = shareSummaryLines(receivables, display)
  const totals = shareSelectionTotals(receivables, display)
  const pendingLabel = formatSharePendingTotals(totals)

  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const submit = submitForm(async (values) => {
    const payload = buildCreateReceivableShareBody({
      receivables,
      debtorName: values.debtorName,
    })
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }
    try {
      const created = await createShare.mutateAsync(payload.body)
      setShare(created)
      appToast.success({ text1: "Link generado" })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  return {
    control,
    errors: formState.errors,
    canGenerate,
    lines,
    totals,
    pendingLabel,
    share,
    submit,
    isPending: createShare.isPending,
    clearShare: () => setShare(null),
    replaceShare: setShare,
  }
}
