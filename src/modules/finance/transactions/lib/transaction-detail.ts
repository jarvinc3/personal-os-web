import { FINANCE_TRANSACTION_TYPE_LABEL } from "@/src/modules/finance/shared/types/entities"
import type {
  FinanceTransaction,
  FinanceTransactionType,
} from "@/src/modules/finance/shared/types/entities"
import {
  canReverseTransaction,
  isTransferTransaction,
} from "@/src/modules/finance/shared/lib/transactions-query"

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
export const TRANSACTION_DETAIL_ACTIONS = [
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
  edit: (transaction: FinanceTransaction) =>
    isTransferTransaction(transaction)
      ? canConfirmTransaction(transaction)
      : canEditTransaction(transaction),
  confirm: canConfirmTransaction,
  unconfirm: canUnlockConfirmedTransaction,
  reverse: canReverseTransaction,
  delete: () => true,
} satisfies Record<TransactionDetailAction, ActionAvailability>

/** Actions the ⋮ menu of a movement offers today, in menu order. */
export function transactionDetailActions(
  transaction: FinanceTransaction
): readonly TransactionDetailAction[] {
  return TRANSACTION_DETAIL_ACTIONS.filter((action) =>
    ACTION_AVAILABILITY[action](transaction)
  )
}
