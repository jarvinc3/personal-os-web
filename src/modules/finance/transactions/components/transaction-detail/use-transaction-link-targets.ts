"use client"

import { useState } from "react"

import { useLoanInstallments } from "@/src/modules/finance/shared/hooks/instruments/use-loan-installments"
import { useLoans } from "@/src/modules/finance/shared/hooks/instruments/use-loans"
import { useReceivables } from "@/src/modules/finance/shared/hooks/planning/use-receivables"
import { useSavingsGoals } from "@/src/modules/finance/shared/hooks/planning/use-savings-goals"
import {
  useLinkTransaction,
  type LinkTransactionBody,
} from "@/src/modules/finance/shared/hooks/transactions/use-transaction-link"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceLoan,
  FinanceLoanInstallment,
  FinanceReceivable,
  FinanceSavingsGoal,
} from "@/src/modules/finance/shared/types/entities.types"
import { useTabsBehavior } from "@/src/shared/hooks/use-tabs-behavior"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

export const LINK_TABS = {
  installment: "installment",
  receivable: "receivable",
  goal: "goal",
} as const

type LinkTab = (typeof LINK_TABS)[keyof typeof LINK_TABS]

type LinkTransactionTargetsOptions = {
  open: boolean
  transactionId: string
  display: FinanceMoneyDisplay
  onOpenChange: (open: boolean) => void
  onLinked: () => void
}

export type LinkInstallmentTargets = {
  loans: readonly FinanceLoan[]
  selectedLoan: FinanceLoan | null
  installments: readonly FinanceLoanInstallment[]
  hasNextPage: boolean
  isFetchingNextPage: boolean
  display: FinanceMoneyDisplay
  onSelectLoan: (loanId: string | null) => void
  onLoadMore: () => void
  onSelect: (body: LinkTransactionBody) => void
}

export type LinkReceivableTargets = {
  receivables: readonly FinanceReceivable[]
  display: FinanceMoneyDisplay
  onSelect: (body: LinkTransactionBody) => void
}

export type LinkGoalTargets = {
  goals: readonly FinanceSavingsGoal[]
  display: FinanceMoneyDisplay
  onSelect: (body: LinkTransactionBody) => void
}

/** Estado y objetivos vinculables de un movimiento: cuota, cobro o meta. */
export function useTransactionLinkTargets({
  open,
  transactionId,
  display,
  onOpenChange,
  onLinked,
}: LinkTransactionTargetsOptions) {
  const [tab, setTab] = useState<LinkTab>(LINK_TABS.installment)
  const [loanId, setLoanId] = useState<string | null>(null)
  const tabsBehavior = useTabsBehavior({
    value: tab,
    onValueChange: (value) => {
      setTab(value as LinkTab)
      setLoanId(null)
    },
  })
  const loansQuery = useLoans(open)
  const receivablesQuery = useReceivables(open)
  const goalsQuery = useSavingsGoals(open)
  const installmentsQuery = useLoanInstallments(open && Boolean(loanId), loanId)
  const link = useLinkTransaction()

  const loans = (loansQuery.data ?? []).filter(
    (loan) => loan.isActive && loan.paidInstallments < loan.totalInstallments
  )
  const installments = infiniteListItems(installmentsQuery.data).filter(
    (installment) => installment.status !== "PAID"
  )
  const receivables = (receivablesQuery.data ?? []).filter(
    (receivable) =>
      receivable.status === "PENDING" || receivable.status === "PARTIAL"
  )
  const goals = (goalsQuery.data ?? []).filter((goal) => !goal.isCompleted)

  function submit(body: LinkTransactionBody) {
    link.mutate(
      { transactionId, body },
      {
        onSuccess: () => {
          appToast.success({ text1: "Movimiento vinculado" })
          onOpenChange(false)
          onLinked()
        },
        onError: (error) =>
          appToast.error({ text1: financeErrorMessage(error) }),
      }
    )
  }

  const installmentTargets: LinkInstallmentTargets = {
    loans,
    selectedLoan: loans.find((loan) => loan.id === loanId) ?? null,
    installments,
    hasNextPage: installmentsQuery.hasNextPage,
    isFetchingNextPage: installmentsQuery.isFetchingNextPage,
    display,
    onSelectLoan: setLoanId,
    onLoadMore: () => void installmentsQuery.fetchNextPage(),
    onSelect: submit,
  }

  return {
    tabsBehavior,
    installmentTargets,
    receivableTargets: { receivables, display, onSelect: submit },
    goalTargets: { goals, display, onSelect: submit },
  }
}
