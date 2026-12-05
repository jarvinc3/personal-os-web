"use client"

import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { TransactionFormBody } from "@/src/modules/finance/transactions/components/transaction-form/transaction-form-body"

export function TransactionEditScreen({
  transactionId,
}: {
  transactionId: string
}) {
  return (
    <FinanceGate>
      <TransactionFormBody
        mode="edit"
        transactionId={transactionId}
        initialType="DEBIT"
      />
    </FinanceGate>
  )
}
