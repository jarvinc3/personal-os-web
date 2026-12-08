"use client"

import { useMemo, useReducer, useState } from "react"

import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useCreateCardPayment } from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import {
  cardPaymentDuplicateFromError,
  nextCardPaymentDuplicateDialog,
  type CardPaymentDuplicateDialog as PendingCardPaymentDuplicate,
} from "@/src/modules/finance/shared/lib/instruments/cards/card-payment-duplicate"
import {
  todayDateInput,
  wallClockToIso,
} from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import { buildCreateCardPaymentBody } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import {
  parseFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type {
  FinanceAccount,
  FinanceCard,
} from "@/src/modules/finance/shared/types/entities.types"
import { useUserTimeZone } from "@/src/modules/settings/hooks/use-user-time-zone"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type CardPaymentFormInput = {
  card: FinanceCard
  accounts: readonly FinanceAccount[]
  initialCurrency: string
  minimumPayment: string | undefined
  closingBalance: string | undefined
  onDone: () => void
}

export type CardPaymentForm = {
  accountId: string
  setAccountId: (accountId: string) => void
  currency: string
  setCurrency: (currency: string) => void
  amount: string
  setAmount: (amount: string) => void
  amountError: string | null
  transactionDate: string
  setTransactionDate: (date: string) => void
  effectiveAccountId: string
  sourceAccount: FinanceAccount | null
  minimum: number | null
  closing: number | null
  display: FinanceMoneyDisplay
  timeZone: string
  pendingDuplicate: PendingCardPaymentDuplicate
  isPending: boolean
  submit: () => Promise<void>
  confirmDuplicate: () => Promise<void>
  cancelDuplicate: () => void
}

export function useCardPaymentForm({
  card,
  accounts,
  initialCurrency,
  minimumPayment,
  closingBalance,
  onDone,
}: CardPaymentFormInput): CardPaymentForm {
  const createMutation = useCreateCardPayment()
  const { config, formatLocale } = useFinanceEnabled()
  const timeZone = useUserTimeZone()
  const [currency, setCurrency] = useState(initialCurrency)
  const [accountId, setAccountId] = useState("")
  const [amount, setAmount] = useState("")
  const [transactionDate, setTransactionDate] = useState(todayDateInput())
  const [amountError, setAmountError] = useState<string | null>(null)
  const [pendingDuplicate, dispatchDuplicate] = useReducer(
    nextCardPaymentDuplicateDialog,
    null
  )

  const display = useMemo(
    () => ({
      currency,
      showCents: config.display.showCents,
      compactNumbers: config.display.compactNumbers,
      locale: formatLocale,
    }),
    [
      currency,
      config.display.compactNumbers,
      config.display.showCents,
      formatLocale,
    ]
  )

  const effectiveAccountId = accountId || accounts[0]?.id || ""
  const sourceAccount =
    accounts.find((account) => account.id === effectiveAccountId) ?? null

  async function submit(): Promise<void> {
    const payload = buildCreateCardPaymentBody({
      fromAccountId: effectiveAccountId,
      cardId: card.id,
      amount,
      currency,
      transactionDate: wallClockToIso(transactionDate, timeZone),
    })
    if (!payload.ok) {
      setAmountError(payload.error)
      return
    }
    try {
      await createMutation.mutateAsync(payload.body)
      appToast.success({ text1: "Pago registrado" })
      onDone()
    } catch (error) {
      const candidate = cardPaymentDuplicateFromError(error)
      if (candidate) {
        dispatchDuplicate({ type: "CONFLICT", body: payload.body, candidate })
        return
      }
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  /** Reenvía el mismo pago confirmando que no es el duplicado del importado. */
  async function confirmDuplicate(): Promise<void> {
    if (!pendingDuplicate) {
      return
    }
    try {
      await createMutation.mutateAsync({
        ...pendingDuplicate.body,
        duplicateAcknowledged: true,
      })
      appToast.success({ text1: "Pago registrado" })
      dispatchDuplicate({ type: "CONFIRMED" })
      onDone()
    } catch (error) {
      dispatchDuplicate({ type: "ACKNOWLEDGEMENT_FAILED" })
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return {
    accountId,
    setAccountId,
    currency,
    setCurrency,
    amount,
    setAmount,
    amountError,
    transactionDate,
    setTransactionDate,
    effectiveAccountId,
    sourceAccount,
    minimum: minimumPayment ? parseFinanceMoney(minimumPayment) : null,
    closing: closingBalance ? parseFinanceMoney(closingBalance) : null,
    display,
    timeZone,
    pendingDuplicate,
    isPending: createMutation.isPending,
    submit,
    confirmDuplicate,
    cancelDuplicate: () => dispatchDuplicate({ type: "CANCELLED" }),
  }
}
