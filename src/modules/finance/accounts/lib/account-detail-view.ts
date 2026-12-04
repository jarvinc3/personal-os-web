import type { FinanceMovementsSource } from "@/src/modules/finance/transactions"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import {
  mergeTransactionsById,
  visibleTransactionTotals,
} from "@/src/modules/finance/shared/lib/transactions-query"
import { shortMonthLabel } from "@/src/shared/lib/date-format"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import type {
  FinanceAccount,
  FinanceBalanceDrift,
  FinanceCard,
  FinanceReconciliationStatusItem,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities"

const FALLBACK_COLOR = "#334155"

type AccountMovementSourcesInput = {
  accountId: string
  cards: readonly FinanceCard[]
}

/** The account itself plus its debit cards, the sources of its movements. */
export function accountMovementSources({
  accountId,
  cards,
}: AccountMovementSourcesInput): FinanceMovementsSource[] {
  const debitCardIds = cards
    .filter((card) => card.type === "DEBIT" && card.accountId === accountId)
    .map((card) => card.id)

  return [{ accountId }, ...debitCardIds.map((cardId) => ({ cardId }))]
}

type AccountDetailViewInput = {
  accountId: string
  account: FinanceAccount | null
  movementSources: readonly FinanceMovementsSource[]
  monthTransactions: readonly (readonly FinanceTransaction[])[]
  drifts: readonly FinanceBalanceDrift[]
  reconciliationItems: readonly FinanceReconciliationStatusItem[]
  display: FinanceMoneyDisplay
  today: Date
}

export type AccountDetailView = {
  movementSources: readonly FinanceMovementsSource[]
  money: FinanceMoneyDisplay
  accent: string
  monthChip: string
  monthTotals: { income: number; expenses: number }
  drifts: FinanceBalanceDrift[]
  reconciliations: FinanceReconciliationStatusItem[]
  title: string
  backHref: string
}

/** Derived values of the account detail: money, month totals and alerts. */
export function buildAccountDetailView({
  accountId,
  account,
  movementSources,
  monthTransactions,
  drifts,
  reconciliationItems,
  display,
  today,
}: AccountDetailViewInput): AccountDetailView {
  const money = {
    ...display,
    currency: account?.currency ?? display.currency,
  }

  return {
    movementSources,
    money,
    accent: account?.color ?? FALLBACK_COLOR,
    monthChip:
      `${shortMonthLabel(today, display.locale)} ${today.getFullYear()}`.toUpperCase(),
    monthTotals: visibleTransactionTotals(
      mergeTransactionsById(monthTransactions),
      money.currency
    ),
    drifts: drifts.filter((drift) => drift.accountId === accountId),
    reconciliations: reconciliationItems.filter(
      (item) => item.kind === "account" && item.accountId === accountId
    ),
    title: account?.institutionName || account?.name || "Cuenta",
    backHref: account?.institutionId
      ? APP_ROUTES.app.financeInstitution(account.institutionId)
      : APP_ROUTES.app.financeProducts,
  }
}
