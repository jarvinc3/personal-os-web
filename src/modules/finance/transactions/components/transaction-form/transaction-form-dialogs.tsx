"use client"

import { CircleAlertIcon, SaveIcon, TriangleAlertIcon } from "lucide-react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import { TransactionActionDialog } from "@/src/modules/finance/transactions/components/transaction-detail/dialogs/transaction-action-dialog"
import type { useTransactionFormSubmit } from "@/src/modules/finance/transactions/hooks/use-transaction-form-submit"

export function TransactionFormDialogs({
  display,
  overdraftConfirmLabel,
  submit,
}: {
  display: FinanceMoneyDisplay
  overdraftConfirmLabel: string
  submit: ReturnType<typeof useTransactionFormSubmit>
}) {
  const overage = submit.pendingBudgetOverage
  const overdraft = submit.pendingOverdraft

  return (
    <>
      <TransactionActionDialog
        open={overage !== null}
        onOpenChange={(open) => {
          if (!open) {
            submit.setPendingBudgetOverage(null)
          }
        }}
        icon={CircleAlertIcon}
        title="Este gasto excede el presupuesto"
        description={
          overage
            ? `${overage.overage.budget.category}: el exceso queda en ${formatFinanceMoney(overage.overage.excess, display)}. ¿Registrar el gasto igual?`
            : ""
        }
        actionLabel="Registrar igual"
        pendingLabel="Registrando…"
        pending={submit.isSubmitting}
        onConfirm={() => {
          const pending = overage
          submit.setPendingBudgetOverage(null)
          if (pending) {
            void submit.submitAfterBudgetWarning({
              body: pending.body,
              values: pending.values,
              account: pending.account,
              planningLink: pending.planningLink,
            })
          }
        }}
      />

      <TransactionActionDialog
        open={overdraft !== null}
        onOpenChange={(open) => {
          if (!open) {
            submit.setPendingOverdraft(null)
          }
        }}
        icon={TriangleAlertIcon}
        actionIcon={SaveIcon}
        title="¿Registrar un gasto mayor que el saldo?"
        description={
          overdraft
            ? `La cuenta ${overdraft.accountName} quedaría en ${formatFinanceMoney(overdraft.projectedBalance, { ...display, currency: overdraft.accountCurrency })}.`
            : ""
        }
        actionLabel={overdraftConfirmLabel}
        pendingLabel="Guardando…"
        pending={submit.isSubmitting}
        onConfirm={() => {
          const pending = overdraft
          submit.setPendingOverdraft(null)
          if (pending) {
            void submit.submitTransactionBody(
              pending.body,
              pending.planningLink
            )
          }
        }}
      />
    </>
  )
}
