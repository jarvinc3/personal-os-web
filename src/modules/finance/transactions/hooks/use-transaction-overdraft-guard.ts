"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

import {
  useCreateTransaction,
  useUpdateTransaction,
} from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import { useLinkTransaction } from "@/src/modules/finance/shared/hooks/transactions/use-transaction-link"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { CreateTransactionBody } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { FINANCE_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"
import { assessExpenseBalance } from "@/src/modules/finance/transactions/lib/transaction/expense-balance"
import type { TransactionFormValues } from "@/src/modules/finance/transactions/lib/transaction/transaction-form"
import {
  planningLinkRequest,
  type PlanningLinkSelection,
} from "@/src/modules/finance/transactions/lib/transaction/planning/planning-link-compatibility"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

export type PendingOverdraft = {
  body: CreateTransactionBody
  accountName: string
  accountCurrency: string
  projectedBalance: number
  planningLink: PlanningLinkSelection | null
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
  const queryClient = useQueryClient()
  const createMutation = useCreateTransaction()
  const updateMutation = useUpdateTransaction()
  const linkMutation = useLinkTransaction()
  const [pendingOverdraft, setPendingOverdraft] =
    useState<PendingOverdraft | null>(null)

  async function createAndMaybeLink(
    body: CreateTransactionBody,
    planningLink: PlanningLinkSelection | null
  ): Promise<void> {
    const created = await createMutation.mutateAsync(body)
    const request = planningLinkRequest({
      isEdit: false,
      transactionId: created.id,
      selection: planningLink,
    })
    if (!request) {
      appToast.success({ text1: "Movimiento creado" })
      return
    }
    try {
      await linkMutation.mutateAsync(request)
      appToast.success({ text1: "Movimiento creado" })
    } catch (linkError) {
      appToast.error({
        text1: `El movimiento se guardó, pero no se pudo vincular a la planificación: ${financeErrorMessage(linkError)}`,
      })
      await queryClient.invalidateQueries({ queryKey: FINANCE_QUERY_KEY })
    }
  }

  async function submitTransactionBody(
    body: CreateTransactionBody,
    planningLink: PlanningLinkSelection | null = null
  ) {
    try {
      if (transaction) {
        await updateMutation.mutateAsync({ id: transaction.id, body })
        appToast.success({ text1: "Movimiento actualizado" })
        onDone()
        return
      }
      await createAndMaybeLink(body, planningLink)
      onDone()
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function submitAfterBudgetWarning({
    body,
    values,
    account,
    planningLink = null,
  }: {
    body: CreateTransactionBody
    values: TransactionFormValues
    account: FinanceAccount | null
    planningLink?: PlanningLinkSelection | null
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
          planningLink,
        })
        return
      }
    }

    await submitTransactionBody(body, planningLink)
  }

  return {
    createMutation,
    updateMutation,
    isSubmitting:
      createMutation.isPending ||
      updateMutation.isPending ||
      linkMutation.isPending,
    pendingOverdraft,
    setPendingOverdraft,
    submitTransactionBody,
    submitAfterBudgetWarning,
  }
}
