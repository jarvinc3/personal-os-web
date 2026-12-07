"use client"

import { useUpdateLoan } from "@/src/modules/finance/shared/hooks/instruments/use-loans"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { buildLoanBody } from "@/src/modules/finance/shared/lib/planning/planning-payloads"
import type { LoanFormValues } from "@/src/modules/finance/loans/lib/loan-form"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

export function useLoanEditSubmit({
  loanId,
  onDone,
}: {
  loanId: string
  onDone: () => void
}) {
  const updateMutation = useUpdateLoan()

  async function submit(values: LoanFormValues) {
    const payload = buildLoanBody(values, { isUpdate: true })
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }
    try {
      await updateMutation.mutateAsync({ id: loanId, body: payload.body })
      appToast.success({ text1: "Préstamo actualizado" })
      onDone()
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return { submit, isPending: updateMutation.isPending }
}
