import {
  productDetailHref,
  type FinanceProductTarget,
} from "@/src/modules/finance/reconciliation"
import { FINANCE_TRANSACTION_TYPE_LABEL } from "@/src/modules/finance/shared/types/entities.types"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceTransaction,
  FinanceTransactionType,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  canReverseTransaction,
  isTransferTransaction,
} from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"

import { canEditTransaction, canUnlockTransaction } from "./transaction-edit.ts"

export function transactionTypeLabel(type: string): string {
  if (type in FINANCE_TRANSACTION_TYPE_LABEL) {
    return FINANCE_TRANSACTION_TYPE_LABEL[type as FinanceTransactionType]
  }
  return type
}

export function canConfirmTransaction(
  transaction: FinanceTransaction
): boolean {
  return transaction.status === "PENDING"
}

export function canUnlockConfirmedTransaction(
  transaction: FinanceTransaction
): boolean {
  return canUnlockTransaction(transaction)
}

/** Actions of the detail menu, in the order the sheet paints them. */
const TRANSACTION_DETAIL_ACTIONS = [
  "edit",
  "confirm",
  "unconfirm",
  "reverse",
  "delete",
] as const

export type TransactionDetailAction =
  (typeof TRANSACTION_DETAIL_ACTIONS)[number]

type ActionAvailability = (transaction: FinanceTransaction) => boolean

const ACTION_AVAILABILITY = {
  // Una transferencia se edita mientras sigue pendiente.
  edit: (transaction: FinanceTransaction) =>
    isTransferTransaction(transaction)
      ? canConfirmTransaction(transaction)
      : canEditTransaction(transaction),
  confirm: canConfirmTransaction,
  unconfirm: canUnlockConfirmedTransaction,
  reverse: canReverseTransaction,
  delete: () => true,
} satisfies Record<TransactionDetailAction, ActionAvailability>

export function transactionDetailActions(
  transaction: FinanceTransaction
): readonly TransactionDetailAction[] {
  return TRANSACTION_DETAIL_ACTIONS.filter((action) =>
    ACTION_AVAILABILITY[action](transaction)
  )
}

export type TransactionProduct =
  | { kind: "card"; card: FinanceCard; href: string }
  | { kind: "account"; account: FinanceAccount; href: string }
  | { kind: "name"; label: "Tarjeta" | "Cuenta"; name: string }

type TransactionProductInput = {
  transaction: FinanceTransaction
  account: FinanceAccount | null
  card: FinanceCard | null
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
}

type ProductHrefInput = {
  target: FinanceProductTarget
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
}

function requireProductHref({
  target,
  accounts,
  cards,
}: ProductHrefInput): string {
  const href = productDetailHref({ target, accounts, cards })
  if (!href) {
    throw new Error("El producto del movimiento no está en el catálogo cargado")
  }
  return href
}

/**
 * Producto del movimiento para la tarjeta compacta bajo la cabecera: la
 * tarjeta si la tiene y, si no, la cuenta. Si el producto no está en el
 * catálogo cargado queda su nombre; las transferencias no llevan tarjeta
 * porque el origen y el destino ya están en su sección.
 */
export function transactionProduct({
  transaction,
  account,
  card,
  accounts,
  cards,
}: TransactionProductInput): TransactionProduct | null {
  if (isTransferTransaction(transaction)) {
    return null
  }
  if (card) {
    return {
      kind: "card",
      card,
      href: requireProductHref({
        target: { cardId: card.id },
        accounts,
        cards,
      }),
    }
  }
  if (account) {
    return {
      kind: "account",
      account,
      href: requireProductHref({
        target: { accountId: account.id },
        accounts,
        cards,
      }),
    }
  }
  const name = transaction.cardName ?? transaction.accountName
  if (!name) {
    return null
  }
  return {
    kind: "name",
    label: transaction.cardName ? "Tarjeta" : "Cuenta",
    name,
  }
}
