"use client"

import {
  CheckIcon,
  ClockIcon,
  GitMergeIcon,
  RotateCcwIcon,
  Trash2Icon,
  UnlinkIcon,
} from "lucide-react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import { PermanentDeletionDialog } from "@/src/modules/finance/shared/components/permanent-deletion-dialog"
import {
  isCardPaymentTransaction,
  isTransferTransaction,
} from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { TransactionActionDialog } from "@/src/modules/finance/transactions/components/transaction-detail/dialogs/transaction-action-dialog"
import type { TransactionResolutionActions } from "@/src/modules/finance/transactions/hooks/use-transaction-resolution-actions"
import type { TransactionStatusActions } from "@/src/modules/finance/transactions/hooks/use-transaction-status-actions"

export type TransactionDialogName =
  "confirm" | "unconfirm" | "reverse" | "merge" | "delete" | "unlink"

type TransactionDetailDialogsProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  open: TransactionDialogName | null
  onOpenChange: (name: TransactionDialogName | null) => void
  status: TransactionStatusActions
  resolution: TransactionResolutionActions
}

function accountLabel(transaction: FinanceTransaction): string {
  if (isCardPaymentTransaction(transaction)) {
    return "la cuenta y la tarjeta"
  }
  if (transaction.cardName) {
    return `la tarjeta ${transaction.cardName}`
  }
  if (transaction.accountName) {
    return `la cuenta ${transaction.accountName}`
  }
  return "la cuenta del movimiento"
}

type ConfirmCopyInput = {
  transaction: FinanceTransaction
  amount: string
  affectedLabel: string
}

function confirmCopy({
  transaction,
  amount,
  affectedLabel,
}: ConfirmCopyInput): { title: string; description: string } {
  if (isCardPaymentTransaction(transaction)) {
    return {
      title: "¿Confirmar el pago de tarjeta?",
      description: `${amount} pasa a contar en el saldo de la cuenta y de la tarjeta.`,
    }
  }
  if (isTransferTransaction(transaction)) {
    return {
      title: "¿Confirmar la transferencia?",
      description: `${amount} pasa a contar en el saldo de las dos cuentas.`,
    }
  }
  return {
    title: "¿Confirmar el movimiento?",
    description: `${amount} pasa a contar en el saldo de ${affectedLabel}.`,
  }
}

export function TransactionDetailDialogs({
  transaction,
  display,
  open,
  onOpenChange,
  status,
  resolution,
}: TransactionDetailDialogsProps) {
  const affectedAccountLabel = accountLabel(transaction)
  const formattedAmount = formatFinanceMoney(transaction.amount, {
    ...display,
    currency: transaction.currency,
  })
  const confirm = confirmCopy({
    transaction,
    amount: formattedAmount,
    affectedLabel: affectedAccountLabel,
  })
  const dialogFor = (name: TransactionDialogName) => ({
    open: open === name,
    onOpenChange: (next: boolean) => onOpenChange(next ? name : null),
  })

  return (
    <>
      <TransactionActionDialog
        {...dialogFor("confirm")}
        icon={CheckIcon}
        title={confirm.title}
        description={confirm.description}
        actionLabel="Confirmar"
        pendingLabel="Confirmando…"
        pending={status.pending.confirming}
        onConfirm={() => {
          onOpenChange(null)
          void status.onConfirm()
        }}
      />

      <TransactionActionDialog
        {...dialogFor("unconfirm")}
        icon={ClockIcon}
        title="¿Marcar como pendiente?"
        description={`${formattedAmount} deja de contar en el saldo de ${affectedAccountLabel} hasta que se confirme otra vez.`}
        actionLabel="Marcar pendiente"
        pendingLabel="Marcando…"
        pending={status.pending.unconfirming}
        onConfirm={() => {
          onOpenChange(null)
          void status.onUnconfirm()
        }}
      />

      <TransactionActionDialog
        {...dialogFor("reverse")}
        icon={RotateCcwIcon}
        title="¿Reversar el movimiento?"
        description={`Se crea el asiento contrario de ${formattedAmount}. El saldo de ${affectedAccountLabel} se corrige y no se puede deshacer.`}
        actionLabel="Reversar"
        pendingLabel="Reversando…"
        pending={status.pending.reversing}
        onConfirm={() => {
          onOpenChange(null)
          void status.onReverse()
        }}
      />

      <TransactionActionDialog
        {...dialogFor("merge")}
        icon={GitMergeIcon}
        title="¿Unir los movimientos?"
        description="Los dos movimientos se unen en uno. No se puede deshacer."
        actionLabel="Unir"
        pendingLabel="Uniendo…"
        pending={resolution.pending.merging}
        onConfirm={() => void resolution.onMerge()}
      />

      <TransactionActionDialog
        {...dialogFor("delete")}
        icon={Trash2Icon}
        title={`¿Eliminar “${transaction.description ?? transaction.merchant ?? "Movimiento"}”?`}
        description={`Se elimina ${formattedAmount}. El saldo de la cuenta se corrige y no se puede deshacer.`}
        actionLabel="Eliminar"
        pendingLabel="Eliminando…"
        pending={resolution.pending.deleting}
        destructive
        onConfirm={() => void resolution.onDelete()}
      />

      <PermanentDeletionDialog
        name={transaction.description ?? transaction.merchant ?? "Movimiento"}
        dialog={resolution.permanentDialog}
      />

      <TransactionActionDialog
        {...dialogFor("unlink")}
        icon={UnlinkIcon}
        title="¿Quitar el vínculo?"
        description="El movimiento deja de estar ligado a la planificación."
        actionLabel="Quitar"
        pendingLabel="Quitando…"
        pending={resolution.pending.unlinking}
        onConfirm={() => void resolution.onUnlink()}
      />
    </>
  )
}
