"use client"

import { useQuery } from "@tanstack/react-query"
import { useState } from "react"

import { apiGet } from "@/src/config/api-client"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useLoanPrepayment } from "@/src/modules/finance/shared/hooks/instruments/use-loans"
import { defaultLoanPaymentAccountId } from "@/src/modules/finance/shared/lib/instruments/loans/loan-payment"
import {
  prepaymentPreviewLines,
  type LoanPrepaymentPreview,
} from "@/src/modules/finance/shared/lib/instruments/loans/loan-prepayment"
import { splitLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import {
  buildLoanPrepaymentBody,
  type LoanPrepaymentMode,
} from "@/src/modules/finance/shared/lib/planning/planning-payloads"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type LoanPrepaymentFormInput = {
  open: boolean
  loanId: string
  currency: string
  penaltyPct: string | null
  loanAccountId: string | null
  currentInstallments: number
  accounts: readonly FinanceAccount[]
  onOpenChange: (open: boolean) => void
}

export function useLoanPrepaymentForm({
  open,
  loanId,
  currency,
  penaltyPct,
  loanAccountId,
  currentInstallments,
  accounts,
  onOpenChange,
}: LoanPrepaymentFormInput) {
  const prepayment = useLoanPrepayment()
  const { config, formatLocale } = useFinanceEnabled()
  const [amount, setAmount] = useState("")
  const [mode, setMode] = useState<LoanPrepaymentMode>("REDUCE_TERM")
  const [accountId, setAccountId] = useState("")
  const [amountError, setAmountError] = useState<string | null>(null)

  const effectiveAccountId =
    accountId ||
    defaultLoanPaymentAccountId({ accounts, loanAccountId, currency })
  const parsedAmount = parseFinanceMoney(amount)
  const display = {
    currency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  const previewQuery = useQuery({
    queryKey: ["finance", "loans", loanId, "prepayment-preview", amount, mode],
    enabled: open && parsedAmount !== null && parsedAmount > 0,
    queryFn: () =>
      apiGet<LoanPrepaymentPreview>(
        `${API_ENDPOINTS.FINANCE.LOAN_PREPAYMENTS_PREVIEW(loanId)}?amount=${parsedAmount}&mode=${mode}`
      ),
  })
  const preview = previewQuery.data
  const previewLines = preview
    ? prepaymentPreviewLines({ preview, currentInstallments, mode, display })
    : []
  const penalty = penaltyPct ? Number(penaltyPct) * (parsedAmount ?? 0) : 0

  async function submit(): Promise<void> {
    const payload = buildLoanPrepaymentBody({
      amount,
      accountId: effectiveAccountId,
      mode,
    })
    if (!payload.ok) {
      setAmountError(payload.error)
      return
    }
    try {
      await prepayment.mutateAsync({ loanId, body: payload.body })
      appToast.success({ text1: "Abono aplicado" })
      onOpenChange(false)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return {
    amount,
    setAmount,
    mode,
    setMode,
    display,
    previewLines,
    penalty,
    effectiveAccountId,
    amountError,
    submit,
    isPending: prepayment.isPending,
    selectAccountDestination: (destination: string) =>
      setAccountId(splitLedgerTarget(destination).accountId ?? ""),
  }
}
