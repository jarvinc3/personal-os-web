"use client"

import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities"
import { canConfirmTransaction } from "@/src/modules/finance/transactions/lib/transaction-detail"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"

type TransactionDetailActionsProps = {
  transaction: FinanceTransaction
  busy: boolean
  confirming: boolean
  onConfirm: () => void
}

export function TransactionDetailActions({
  transaction,
  busy,
  confirming,
  onConfirm,
}: TransactionDetailActionsProps) {
  if (!canConfirmTransaction(transaction)) {
    return null
  }

  return (
    <Button type="button" disabled={busy} onClick={onConfirm}>
      {confirming ? <Spinner data-icon="inline-start" /> : null}
      Confirmar
    </Button>
  )
}
