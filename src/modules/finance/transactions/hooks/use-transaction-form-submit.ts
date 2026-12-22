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
import type { PlanningLinkSelection } from "@/src/modules/finance/transactions/lib/transaction/planning/planning-link-compatibility"
import { useTransactionOverdraftGuard } from "@/src/modules/finance/transactions/hooks/use-transaction-overdraft-guard"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

export type PendingBudgetOverage = {
  body: CreateTransactionBody
  values: TransactionFormValues
  account: FinanceAccount | null
  overage: BudgetOverage
  planningLink: PlanningLinkSelection | null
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
  planningLink,
  planningLinkIsValid,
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
  planningLink: PlanningLinkSelection | null
  planningLinkIsValid: boolean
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
    if (planningLink && !planningLinkIsValid) {
      appToast.error({
        text1:
          "El vínculo de planificación ya no es compatible con el movimiento.",
      })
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
    const linkToApply = isEdit ? null : planningLink
    if (overage) {
      setPendingBudgetOverage({
        body: payload.body,
        values,
        account,
        overage,
        planningLink: linkToApply,
      })
      return
    }

    await guard.submitAfterBudgetWarning({
      body: payload.body,
      values,
      account,
      planningLink: linkToApply,
    })
  })

  return {
    ...guard,
    onSubmit,
    pendingBudgetOverage,
    setPendingBudgetOverage,
  }
}
