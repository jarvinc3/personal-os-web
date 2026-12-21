import type {
  FinanceTransaction,
  FinanceTransactionStatus,
} from "@/src/modules/finance/shared/types/entities.types"

export function canReverseTransaction(
  tx: Pick<FinanceTransaction, "status">
): boolean {
  return tx.status === "CONFIRMED"
}

export function isCardPaymentTransaction(
  item: Pick<FinanceTransaction, "type">
): boolean {
  return item.type === "CARD_PAYMENT"
}

/** Transferencia o pago de tarjeta: operación con origen y destino propios. */
export function isTransferTransaction(
  item: Pick<FinanceTransaction, "type" | "transferGroupId">
): boolean {
  return (
    item.type === "TRANSFER" ||
    isCardPaymentTransaction(item) ||
    Boolean(item.transferGroupId)
  )
}

/** Transferencia entre cuentas: la única que edita el formulario de transferencia. */
export function isAccountTransferTransaction(
  item: Pick<FinanceTransaction, "type" | "transferGroupId">
): boolean {
  return !isCardPaymentTransaction(item) && isTransferTransaction(item)
}

const NON_COUNTING_STATUSES: ReadonlySet<FinanceTransactionStatus> = new Set([
  "REVERSED",
  "CANCELLED",
  "DECLINED",
])

/** Reversed, cancelled and declined movements never add to a total. */
export function isInactiveTransactionStatus(
  status: FinanceTransactionStatus
): boolean {
  return NON_COUNTING_STATUSES.has(status)
}

export function transactionInstrumentLabel(
  item: Pick<FinanceTransaction, "accountName" | "cardName">
): string | null {
  return item.cardName ?? item.accountName
}

export function transferDirectionLabel(
  item: Pick<
    FinanceTransaction,
    "accountName" | "cardName" | "transferToAccountName" | "transferToCardName"
  >
): string {
  const origin = item.accountName ?? item.cardName ?? "Origen"
  const destination =
    item.transferToAccountName ?? item.transferToCardName ?? "Destino"
  return `${origin} → ${destination}`
}
