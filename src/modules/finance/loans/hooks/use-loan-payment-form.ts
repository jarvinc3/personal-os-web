"use client"

import { useState } from "react"

import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { usePayLoanInstallment } from "@/src/modules/finance/shared/hooks/instruments/use-loans"
import {
  defaultLoanPaymentAccountId,
  installmentDueTotal,
  installmentExcess,
} from "@/src/modules/finance/shared/lib/instruments/loans/loan-payment"
import { splitLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import { buildPayLoanInstallmentBody } from "@/src/modules/finance/shared/lib/planning/planning-payloads"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type {
  FinanceAccount,
  FinanceLoanInstallment,
} from "@/src/modules/finance/shared/types/entities.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type LoanPaymentFormInput = {
  loanId: string
  currency: string
  loanAccountId: string | null
  installment: FinanceLoanInstallment | null
  accounts: readonly FinanceAccount[]
  onOpenChange: (open: boolean) => void
}

export function useLoanPaymentForm({
  loanId,
  currency,
  loanAccountId,
  installment,
  accounts,
  onOpenChange,
}: LoanPaymentFormInput) {
  const payment = usePayLoanInstallment()
  const { config, formatLocale } = useFinanceEnabled()
  const [amount, setAmount] = useState("")
  const [accountId, setAccountId] = useState("")
  const [excessAsPrepayment, setExcessAsPrepayment] = useState(false)
  const [amountError, setAmountError] = useState<string | null>(null)

  const display = {
    currency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }
  const dueTotal = installment ? installmentDueTotal(installment) : 0
  const effectiveAccountId =
    accountId ||
    defaultLoanPaymentAccountId({ accounts, loanAccountId, currency })
  // The field works with a raw amount, so the default is the plain due total.
  const writtenAmount = amount || (installment ? dueTotal.toFixed(2) : "")
  const parsedAmount = parseFinanceMoney(writtenAmount) ?? 0
  const excess = installmentExcess(parsedAmount, dueTotal)
  const needsExcessChoice = excess > 0 && !excessAsPrepayment
  const canSubmit =
    installment !== null &&
    parsedAmount > 0 &&
    Boolean(effectiveAccountId) &&
    !needsExcessChoice

  async function submit(): Promise<void> {
    const payload = buildPayLoanInstallmentBody({
      amount: writtenAmount,
      accountId: effectiveAccountId,
      excessAsPrepayment,
    })
    if (!payload.ok) {
      setAmountError(payload.error)
      return
    }
    try {
      const paid = await payment.mutateAsync({ loanId, body: payload.body })
      appToast.success({
        text1:
          paid.status === "PAID"
            ? `Cuota ${paid.installmentNo} pagada`
            : `Abono parcial a la cuota ${paid.installmentNo}`,
      })
      setAmount("")
      setExcessAsPrepayment(false)
      setAmountError(null)
      onOpenChange(false)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return {
    display,
    dueTotal,
    writtenAmount,
    parsedAmount,
    excess,
    needsExcessChoice,
    effectiveAccountId,
    amountError,
    canSubmit,
    isPending: payment.isPending,
    submit,
    changeAmount: (next: string) => {
      setAmount(next)
      setExcessAsPrepayment(false)
    },
    correctAmount: () => setAmount(""),
    applyExcessToCapital: () => setExcessAsPrepayment(true),
    excessAsPrepayment,
    clearError: () => setAmountError(null),
    handleOpenChange: (next: boolean) => {
      if (!next) {
        setAmountError(null)
      }
      onOpenChange(next)
    },
    selectAccountDestination: (destination: string) =>
      setAccountId(splitLedgerTarget(destination).accountId ?? ""),
  }
}
