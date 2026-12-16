"use client"

import { RotateCcwIcon, Trash2Icon } from "lucide-react"

import { PermanentDeletionDialog } from "@/src/modules/finance/shared/components/permanent-deletion-dialog"
import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { TransactionActionDialog } from "@/src/modules/finance/transactions/components/transaction-detail/dialogs/transaction-action-dialog"
import type { TransactionRowActionDialog } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"
import { transactionRowName } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-options"

type TransactionRowActionDialogsProps = {
  dialog: TransactionRowActionDialog | null
  pending: boolean
  display: FinanceMoneyDisplay
  permanentDialog: RecordRemovalDialog
  permanentName: string
  onConfirm: () => void
  onDismiss: () => void
}

function accountLabel(transaction: FinanceTransaction): string {
  if (transaction.cardName) {
    return `la tarjeta ${transaction.cardName}`
  }
  if (transaction.accountName) {
    return `la cuenta ${transaction.accountName}`
  }
  return "la cuenta del movimiento"
}

function amountLabel(
  transaction: FinanceTransaction,
  display: FinanceMoneyDisplay
): string {
  return formatFinanceMoney(transaction.amount, {
    ...display,
    currency: transaction.currency,
  })
}

/** Confirmaciones de reversar y eliminar un movimiento desde una lista. */
export function TransactionRowActionDialogs({
  dialog,
  pending,
  display,
  permanentDialog,
  permanentName,
  onConfirm,
  onDismiss,
}: TransactionRowActionDialogsProps) {
  const transaction = dialog?.transaction ?? null
  const amount = transaction ? amountLabel(transaction, display) : ""
  const affected = transaction
    ? accountLabel(transaction)
    : "la cuenta del movimiento"
  const name = transaction ? transactionRowName(transaction) : "Movimiento"

  return (
    <>
      <TransactionActionDialog
        open={dialog?.action === "reverse"}
        onOpenChange={(open) => {
          if (!open) {
            onDismiss()
          }
        }}
        icon={RotateCcwIcon}
        title="¿Reversar el movimiento?"
        description={`Se crea el asiento contrario de ${amount}. El saldo de ${affected} se corrige y no se puede deshacer.`}
        actionLabel="Reversar"
        pendingLabel="Reversando…"
        pending={pending}
        onConfirm={onConfirm}
      />

      <TransactionActionDialog
        open={dialog?.action === "delete"}
        onOpenChange={(open) => {
          if (!open) {
            onDismiss()
          }
        }}
        icon={Trash2Icon}
        title={`¿Eliminar “${name}”?`}
        description={`${amount} se mueve a la papelera y sale de la lista. Puedes deshacerlo desde el aviso.`}
        actionLabel="Eliminar"
        pendingLabel="Eliminando…"
        pending={pending}
        destructive
        onConfirm={onConfirm}
      />

      <PermanentDeletionDialog name={permanentName} dialog={permanentDialog} />
    </>
  )
}
