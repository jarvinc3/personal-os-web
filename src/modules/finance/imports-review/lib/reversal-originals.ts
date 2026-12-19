import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceTransaction,
  ImportReviewCandidate,
} from "@/src/modules/finance/shared/types/entities.types"

/**
 * El back solo enlaza reversos a gastos confirmados de la misma moneda y por un
 * monto igual o mayor; el selector oculta el resto para no mandar un 422 seguro.
 */
export function filterReversalOriginals(
  transactions: readonly FinanceTransaction[],
  candidate: ImportReviewCandidate
): FinanceTransaction[] {
  return transactions.filter((transaction) =>
    matchesReversalOriginal(transaction, candidate)
  )
}

function matchesReversalOriginal(
  transaction: FinanceTransaction,
  candidate: ImportReviewCandidate
): boolean {
  if (transaction.type !== "DEBIT" || transaction.status !== "CONFIRMED") {
    return false
  }
  if (transaction.transferGroupId) {
    return false
  }
  if (candidate.currency && transaction.currency !== candidate.currency) {
    return false
  }
  if (candidate.amount === null) {
    return true
  }
  const amount = parseFinanceMoney(transaction.amount)
  return amount === null || amount >= candidate.amount
}
