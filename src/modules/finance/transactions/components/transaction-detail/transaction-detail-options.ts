import {
  CheckIcon,
  ClockIcon,
  PencilIcon,
  RotateCcwIcon,
  Trash2Icon,
  type LucideIcon,
} from "lucide-react"

import { isTransferTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import {
  transactionDetailActions,
  type TransactionDetailAction,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"

export type TransactionDetailOption = {
  id: TransactionDetailAction
  title: string
  icon: LucideIcon
  destructive?: boolean
}

/** Opciones del menú del detalle, en el orden que devuelve la regla. */
export function transactionDetailOptions(
  transaction: FinanceTransaction
): readonly TransactionDetailOption[] {
  const isTransfer = isTransferTransaction(transaction)
  const label: Record<
    TransactionDetailAction,
    { title: string; icon: LucideIcon; destructive?: boolean }
  > = {
    edit: {
      title: isTransfer ? "Editar transferencia" : "Editar movimiento",
      icon: PencilIcon,
    },
    confirm: { title: "Confirmar", icon: CheckIcon },
    unconfirm: { title: "Marcar como pendiente", icon: ClockIcon },
    reverse: { title: "Reversar", icon: RotateCcwIcon },
    delete: { title: "Eliminar", icon: Trash2Icon, destructive: true },
  }

  return transactionDetailActions(transaction).map((action) => ({
    id: action,
    ...label[action],
  }))
}
