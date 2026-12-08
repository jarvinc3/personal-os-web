import type { CardBalanceFormValues } from "@/src/modules/finance/catalog/lib/card-balance-form"
import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"

export type CardBalanceMode =
  { kind: "edit"; currency: string } | { kind: "add"; currency: string }

export function cardBalanceFormValues(
  card: FinanceCard | null,
  mode: CardBalanceMode
): CardBalanceFormValues {
  const existing = card?.balances.find(
    (item) => item.currency === mode.currency
  )
  return {
    currency: existing?.currency ?? mode.currency,
    balance: existing?.balance ?? "",
    creditLimit: existing?.creditLimit ?? "",
  }
}

export function initialCardBalanceMode(
  card: FinanceCard | null,
  defaultCurrency: string
): CardBalanceMode {
  const primary = card?.balances[0]
  if (primary) {
    return { kind: "edit", currency: primary.currency }
  }
  return { kind: "add", currency: defaultCurrency }
}
