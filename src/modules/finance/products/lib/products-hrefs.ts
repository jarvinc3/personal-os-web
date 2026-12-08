import {
  productDetailHref,
  reconciliationProductHref,
} from "@/src/modules/finance/reconciliation"
import type {
  FinanceAccount,
  FinanceBalanceDrift,
  FinanceCard,
  FinanceReconciliationStatusItem,
} from "@/src/modules/finance/shared/types/entities.types"

type ProductTargets = {
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
}

export function reconciliationStatusHref(
  item: FinanceReconciliationStatusItem,
  { accounts, cards }: ProductTargets
): string | null {
  return reconciliationProductHref({ item, accounts, cards })
}

export function balanceDriftHref(
  drift: FinanceBalanceDrift,
  { accounts, cards }: ProductTargets
): string | null {
  return productDetailHref({
    target: { accountId: drift.accountId, cardId: drift.cardId },
    accounts,
    cards,
  })
}
