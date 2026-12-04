import { resolveCardDisplayBalances } from "@/src/modules/finance/shared/lib/card-balances"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type {
  FinanceAccount,
  FinanceBalanceDrift,
  FinanceCard,
  FinanceReconciliationStatusItem,
} from "@/src/modules/finance/shared/types/entities"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

type CardBalance = ReturnType<typeof resolveCardDisplayBalances>[number]

type CardDetailViewInput = {
  cardId: string
  card: FinanceCard | null
  accounts: readonly FinanceAccount[]
  display: FinanceMoneyDisplay
  drifts: readonly FinanceBalanceDrift[]
  reconciliationItems: readonly FinanceReconciliationStatusItem[]
}

export type CardDetailView = {
  balances: CardBalance[]
  primaryBalance: CardBalance | undefined
  money: FinanceMoneyDisplay
  isCredit: boolean
  upcomingCycle: { cycleEnd: string; dueDate: string | null } | null
  drifts: FinanceBalanceDrift[]
  reconciliations: FinanceReconciliationStatusItem[]
  title: string
  backHref: string
}

/** Derived values of the card detail: balances, cycle and alerts. */
export function buildCardDetailView({
  cardId,
  card,
  accounts,
  display,
  drifts,
  reconciliationItems,
}: CardDetailViewInput): CardDetailView {
  const reconciliations = reconciliationItems.filter(
    (item) => item.kind === "card" && item.cardId === cardId
  )

  if (!card) {
    return {
      balances: [],
      primaryBalance: undefined,
      money: display,
      isCredit: false,
      upcomingCycle: null,
      drifts: [],
      reconciliations,
      title: "Tarjeta",
      backHref: APP_ROUTES.app.financeProducts,
    }
  }

  const balances = resolveCardDisplayBalances(card, accounts)
  const primaryBalance = balances[0]
  const isCredit = card.type === "CREDIT"

  return {
    balances,
    primaryBalance,
    money: {
      ...display,
      currency: primaryBalance ? primaryBalance.currency : display.currency,
    },
    isCredit,
    upcomingCycle: card.nextStatementDate
      ? { cycleEnd: card.nextStatementDate, dueDate: card.nextPaymentDueDate }
      : null,
    drifts: isCredit ? drifts.filter((drift) => drift.cardId === cardId) : [],
    reconciliations,
    title: card.institutionName || card.name || "Tarjeta",
    backHref: APP_ROUTES.app.financeInstitution(card.institutionId),
  }
}
