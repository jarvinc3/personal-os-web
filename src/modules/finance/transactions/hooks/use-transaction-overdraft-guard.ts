"use client"

import { useState } from "react"

import {
  useCreateTransaction,
  useUpdateTransaction,
} from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { CreateTransactionBody } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { assessExpenseBalance } from "@/src/modules/finance/transactions/lib/transaction/expense-balance"
import type { TransactionFormValues } from "@/src/modules/finance/transactions/lib/transaction/transaction-form"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

export type PendingOverdraft = {
  body: CreateTransactionBody
  accountName: string
  accountCurrency: string
  projectedBalance: number
}

export function useTransactionOverdraftGuard({
  transaction,
  display,
  onDone,
}: {
  transaction: FinanceTransaction | null
  display: FinanceMoneyDisplay
  onDone: () => void
}) {
  const createMutation = useCreateTransaction()
  const updateMutation = useUpdateTransaction()
  const [pendingOverdraft, setPendingOverdraft] =
    useState<PendingOverdraft | null>(null)

  async function submitTransactionBody(body: CreateTransactionBody) {
    try {
      if (transaction) {
        await updateMutation.mutateAsync({ id: transaction.id, body })
        appToast.success({ text1: "Movimiento actualizado" })
      } else {
        await createMutation.mutateAsync(body)
        appToast.success({ text1: "Movimiento creado" })
      }
      onDone()
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function submitAfterBudgetWarning({
    body,
    values,
    account,
  }: {
    body: CreateTransactionBody
    values: TransactionFormValues
    account: FinanceAccount | null
  }) {
    if (values.type === "DEBIT" && account) {
      const verdict = assessExpenseBalance({
        accountType: account.type,
        balance: account.balance,
        amount: values.amount,
        accountCurrency: account.currency,
        transactionCurrency: values.currency,
      })
      if (verdict.status === "blocked") {
        appToast.error({
          text1: "El efectivo no puede quedar negativo",
          text2: `Saldo disponible: ${formatFinanceMoney(account.balance, { ...display, currency: account.currency })}.`,
        })
        return
      }
      if (verdict.status === "confirm") {
        setPendingOverdraft({
          body,
          accountName: account.name,
          accountCurrency: account.currency,
          projectedBalance: verdict.projectedBalance,
        })
        return
      }
    }

    await submitTransactionBody(body)
  }

  return {
    createMutation,
    updateMutation,
    isSubmitting: createMutation.isPending || updateMutation.isPending,
    pendingOverdraft,
    setPendingOverdraft,
    submitTransactionBody,
    submitAfterBudgetWarning,
  }
}
