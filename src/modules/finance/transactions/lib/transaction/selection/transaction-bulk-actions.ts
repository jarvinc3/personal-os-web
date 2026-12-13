import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import {
  transactionDetailActions,
  transactionTypeLabel,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"

/**
 * Las acciones que Transacciones aplica a varios movimientos a la vez, en el
 * orden en que las pinta la barra de selección. Son las mismas del detalle del
 * movimiento: de ahí sale qué acepta cada uno, no se repite la regla aquí.
 */
export const TRANSACTION_BULK_ACTIONS = [
  "confirm",
  "unconfirm",
  "reverse",
  "delete",
] as const

export type TransactionBulkAction = (typeof TRANSACTION_BULK_ACTIONS)[number]

export type BulkActionAvailability = Record<TransactionBulkAction, boolean>

/** Confirmadas antes de correr: una reversión no se deshace y un borrado asusta. */
const CONFIRMED_BULK_ACTIONS = ["reverse", "delete"] as const

export type ConfirmedBulkAction = (typeof CONFIRMED_BULK_ACTIONS)[number]

const confirmedBulkActions: ReadonlySet<TransactionBulkAction> = new Set(
  CONFIRMED_BULK_ACTIONS
)

const DONE_LABEL: Record<
  TransactionBulkAction,
  { readonly one: string; readonly many: string }
> = {
  confirm: { one: "Movimiento confirmado", many: "movimientos confirmados" },
  unconfirm: {
    one: "Movimiento marcado como pendiente",
    many: "movimientos marcados como pendientes",
  },
  reverse: { one: "Movimiento reversado", many: "movimientos reversados" },
  delete: { one: "Movimiento eliminado", many: "movimientos eliminados" },
}

const FAILED_VERB: Record<TransactionBulkAction, string> = {
  confirm: "confirmar",
  unconfirm: "marcar como pendiente",
  reverse: "reversar",
  delete: "eliminar",
}

const FAILURE_NAMES_LIMIT = 3

/** Si el detalle deja correr la acción, la selección también la acepta. */
export function acceptsBulkAction(
  transaction: FinanceTransaction,
  action: TransactionBulkAction
): boolean {
  return transactionDetailActions(transaction).includes(action)
}

function everyAccepts(
  transactions: readonly FinanceTransaction[],
  action: TransactionBulkAction
): boolean {
  if (transactions.length === 0) {
    return false
  }
  return transactions.every((transaction) =>
    acceptsBulkAction(transaction, action)
  )
}

/** Una acción queda habilitada solo cuando todos los elegidos la aceptan. */
export function bulkActionAvailability(
  transactions: readonly FinanceTransaction[]
): BulkActionAvailability {
  return {
    confirm: everyAccepts(transactions, "confirm"),
    unconfirm: everyAccepts(transactions, "unconfirm"),
    reverse: everyAccepts(transactions, "reverse"),
    delete: everyAccepts(transactions, "delete"),
  }
}

export function bulkActionNeedsConfirmation(
  action: TransactionBulkAction
): action is ConfirmedBulkAction {
  return confirmedBulkActions.has(action)
}

/** Lo que se avisa al terminar: una acción en singular o la cuenta en plural. */
export function bulkActionDoneLabel(
  action: TransactionBulkAction,
  count: number
): string {
  const label = DONE_LABEL[action]
  return count === 1 ? label.one : `${count} ${label.many}`
}

/** Lo que se avisa cuando alguna llamada falla y el resto quedó aplicado. */
export function bulkActionFailureLabel(
  action: TransactionBulkAction,
  count: number
): string {
  const verb = FAILED_VERB[action]
  return count === 1
    ? `No se pudo ${verb} 1 movimiento`
    : `No se pudieron ${verb} ${count} movimientos`
}

/** Cómo se nombra un movimiento en un aviso, sin depender de sus categorías. */
export function transactionBulkLabel(transaction: FinanceTransaction): string {
  const name =
    transaction.merchantName ??
    transaction.merchant ??
    transaction.description ??
    transaction.accountName
  return name?.trim() || transactionTypeLabel(transaction.type)
}

/** Cuáles fallaron, acotado para que el aviso no crezca sin control. */
export function bulkFailureNames(labels: readonly string[]): string {
  const shown = labels.slice(0, FAILURE_NAMES_LIMIT)
  const rest = labels.length - shown.length
  if (rest <= 0) {
    return shown.join(", ")
  }
  return `${shown.join(", ")} y ${rest} más`
}
