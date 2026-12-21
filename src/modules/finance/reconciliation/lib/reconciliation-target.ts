export const RECONCILIATION_CURRENCY_QUERY_KEY = "currency"

export type ReconciliationBalance = {
  currency: string
  balance: string
}

export type ReconciliationSheetTarget = {
  kind: "account" | "card"
  id: string
  currency: string
  name: string
  balance: string
}

/**
 * Targets the balance matching the requested currency when the product has
 * one. Unknown currencies keep the provided target instead of opening an
 * empty reconciliation.
 */
export function reconciliationTargetForCurrency({
  target,
  balances,
  currency,
}: {
  target: ReconciliationSheetTarget
  balances?: readonly ReconciliationBalance[]
  currency?: string | null
}): ReconciliationSheetTarget {
  const requested = currency?.trim()
  if (!requested) {
    return target
  }
  const balance = balances?.find((item) => item.currency === requested)
  if (!balance) {
    return target
  }
  return {
    ...target,
    currency: balance.currency,
    balance: balance.balance,
  }
}
