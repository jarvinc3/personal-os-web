import {
  CheckIcon,
  ClockIcon,
  LinkIcon,
  PencilIcon,
  RotateCcwIcon,
  Trash2Icon,
  UnlinkIcon,
  type LucideIcon,
} from "lucide-react"

import { isTransferTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import {
  transactionDetailActions,
  type TransactionDetailAction,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"

/** Nombre del movimiento en avisos y confirmaciones. */
export function transactionRowName(transaction: FinanceTransaction): string {
  return transaction.description ?? transaction.merchant ?? "Movimiento"
}

export type TransactionDetailOption = {
  id: TransactionDetailAction
  title: string
  icon: LucideIcon
  destructive?: boolean
  quickAction?: boolean
}

export const TRANSACTION_PLANNING_OPTION_ID = "planning" as const

export type TransactionPlanningOption = {
  id: typeof TRANSACTION_PLANNING_OPTION_ID
  title: string
  icon: LucideIcon
}

export type TransactionDetailSheetOption =
  TransactionDetailOption | TransactionPlanningOption

/** Opción de planificación del detalle: no aplica a transferencias ni pagos de tarjeta. */
export function transactionPlanningOption(
  transaction: FinanceTransaction
): TransactionPlanningOption | null {
  if (isTransferTransaction(transaction)) {
    return null
  }
  const linked = Boolean(transaction.planningLink)
  return {
    id: TRANSACTION_PLANNING_OPTION_ID,
    title: linked ? "Quitar vínculo" : "Vincular planificación",
    icon: linked ? UnlinkIcon : LinkIcon,
  }
}

/** Opciones del menú del movimiento, en el orden que devuelve la regla. */
export function transactionDetailOptions(
  transaction: FinanceTransaction
): readonly TransactionDetailOption[] {
  const isTransfer = isTransferTransaction(transaction)
  const label: Record<
    TransactionDetailAction,
    {
      title: string
      icon: LucideIcon
      destructive?: boolean
      quickAction?: boolean
    }
  > = {
    edit: {
      title: isTransfer ? "Editar transferencia" : "Editar movimiento",
      icon: PencilIcon,
    },
    confirm: { title: "Confirmar", icon: CheckIcon, quickAction: true },
    unconfirm: {
      title: "Marcar como pendiente",
      icon: ClockIcon,
      quickAction: true,
    },
    reverse: { title: "Reversar", icon: RotateCcwIcon },
    delete: {
      title: "Eliminar",
      icon: Trash2Icon,
      destructive: true,
      quickAction: true,
    },
  }

  return transactionDetailActions(transaction).map((action) => ({
    id: action,
    ...label[action],
  }))
}

/** Opciones del sheet del detalle: suma la planificación antes de las acciones destructivas. */
export function transactionDetailSheetOptions(
  transaction: FinanceTransaction
): readonly TransactionDetailSheetOption[] {
  const options = transactionDetailOptions(transaction)
  const planning = transactionPlanningOption(transaction)
  if (!planning) {
    return options
  }
  const regular = options.filter((option) => option.id !== "delete")
  const destructive = options.filter((option) => option.id === "delete")
  return [...regular, planning, ...destructive]
}
