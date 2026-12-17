import {
  productDetailHref,
  reconciliationProductHref,
} from "@/src/modules/finance/reconciliation"
import type { InstitutionStackItem } from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import type {
  FinanceAccount,
  FinanceBalanceDrift,
  FinanceCard,
  FinanceReconciliationStatusItem,
} from "@/src/modules/finance/shared/types/entities.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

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

/** Detail screen opened when a card of the products stack is pressed. */
export function stackItemHref(item: InstitutionStackItem): string {
  return item.kind === "institution"
    ? APP_ROUTES.app.financeInstitution(item.id)
    : APP_ROUTES.app.financeCashAccount(item.id)
}
