"use client"

import { useState } from "react"
import type { UseFormHandleSubmit } from "react-hook-form"

import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { wallClockToIso } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import {
  buildCreateTransactionBody,
  buildTransactionMetadataBody,
  splitLedgerTarget,
  type CreateTransactionBody,
} from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  budgetOverageForExpense,
  type BudgetOverage,
} from "@/src/modules/finance/transactions/lib/transaction/budget-overage"
import type { TransactionFormValues } from "@/src/modules/finance/transactions/lib/transaction/transaction-form"
import { useTransactionOverdraftGuard } from "@/src/modules/finance/transactions/hooks/use-transaction-overdraft-guard"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

export type PendingBudgetOverage = {
  body: CreateTransactionBody
  values: TransactionFormValues
  account: FinanceAccount | null
  overage: BudgetOverage
}

export function useTransactionFormSubmit({
  transaction,
  isEdit,
  metadataOnly,
  isTransferLeg,
  accounts,
  display,
  timeZone,
  budgetStatus,
  onDone,
  handleSubmit,
}: {
  transaction: FinanceTransaction | null
  isEdit: boolean
  metadataOnly: boolean
  isTransferLeg: boolean
  accounts: FinanceAccount[]
  display: FinanceMoneyDisplay
  timeZone: string
  budgetStatus: {
    data: Parameters<typeof budgetOverageForExpense>[0]["budgets"] | undefined
    refetch: () => Promise<{
      data?: Parameters<typeof budgetOverageForExpense>[0]["budgets"]
    }>
  }
  onDone: () => void
  handleSubmit: UseFormHandleSubmit<TransactionFormValues>
}) {
  const guard = useTransactionOverdraftGuard({ transaction, display, onDone })
  const [pendingBudgetOverage, setPendingBudgetOverage] =
    useState<PendingBudgetOverage | null>(null)

  const onSubmit = handleSubmit(async (values) => {
    if (isTransferLeg) {
      return
    }
    if (metadataOnly && transaction) {
      try {
        await guard.updateMutation.mutateAsync({
          id: transaction.id,
          body: buildTransactionMetadataBody(values),
        })
        appToast.success({ text1: "Movimiento actualizado" })
        onDone()
      } catch (error) {
        appToast.error({ text1: financeErrorMessage(error) })
      }
      return
    }
    const target = splitLedgerTarget(values.destination)
    const payload = buildCreateTransactionBody(
      {
        ...values,
        transactionDate: wallClockToIso(values.transactionDate, timeZone),
        accountId: target.accountId,
        cardId: target.cardId,
      },
      { isUpdate: isEdit }
    )
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }

    const account = target.accountId
      ? (accounts.find((item) => item.id === target.accountId) ?? null)
      : null
    const budgets =
      budgetStatus.data ?? (await budgetStatus.refetch()).data ?? []
    const overage =
      !isEdit && values.type === "DEBIT" && values.currency === display.currency
        ? budgetOverageForExpense({
            budgets,
            categoryId: values.categoryId,
            date: values.transactionDate,
            amount: values.amount,
          })
        : null
    if (overage) {
      setPendingBudgetOverage({
        body: payload.body,
        values,
        account,
        overage,
      })
      return
    }

    await guard.submitAfterBudgetWarning({
      body: payload.body,
      values,
      account,
    })
  })

  return {
    ...guard,
    onSubmit,
    pendingBudgetOverage,
    setPendingBudgetOverage,
  }
}
