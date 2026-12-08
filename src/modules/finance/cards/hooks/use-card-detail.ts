"use client"

import { buildCardDetailView } from "@/src/modules/finance/cards/lib/card-detail-view"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useCardStatements } from "@/src/modules/finance/shared/hooks/instruments/use-card-statements"
import { useCards } from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import {
  useFinanceIntegrity,
  useRecalculateBalance,
} from "@/src/modules/finance/shared/hooks/accounts/use-integrity"
import { useReconciliationStatus } from "@/src/modules/finance/shared/hooks/transactions/use-reconciliations"
import {
  financeErrorMessage,
  financeLoadErrorMessage,
} from "@/src/modules/finance/shared/lib/query/finance-error"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import { recalculationPayload } from "@/src/modules/finance/shared/lib/reconciliation/integrity"
import { monthKeyFromDate } from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import type {
  FinanceBalanceDrift,
  FinanceCardStatement,
} from "@/src/modules/finance/shared/types/entities.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

export type CardDetailStatements = {
  items: readonly FinanceCardStatement[]
  first: FinanceCardStatement | undefined
  isPending: boolean
  isError: boolean
  error: unknown
  isFetching: boolean
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onRetry: () => void
  onLoadMore: () => void
}

export function useCardDetail(cardId: string) {
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const display = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  const cardsQuery = useCards(isEnabled)
  const accountsQuery = useAccounts(isEnabled)
  const statementsQuery = useCardStatements(isEnabled, cardId)
  const integrityQuery = useFinanceIntegrity(isEnabled, { cardId })
  const reconciliationStatusQuery = useReconciliationStatus(
    isEnabled,
    monthKeyFromDate(new Date())
  )
  const recalculateBalance = useRecalculateBalance()
  const statements = infiniteListItems(statementsQuery.data)

  const card =
    (cardsQuery.data ?? []).find((item) => item.id === cardId) ?? null
  const view = buildCardDetailView({
    cardId,
    card,
    accounts: accountsQuery.data ?? [],
    display,
    drifts: integrityQuery.data?.drifts ?? [],
    reconciliationItems: reconciliationStatusQuery.data?.items ?? [],
  })

  function onRecalculate(drift: FinanceBalanceDrift) {
    recalculateBalance.mutate(recalculationPayload(drift), {
      onSuccess: () => appToast.success({ text1: "Saldo corregido" }),
      onError: (error) => appToast.error({ text1: financeErrorMessage(error) }),
    })
  }

  return {
    card,
    isEnabled,
    baseCurrency: config.baseCurrency,
    money: view.money,
    balances: view.balances,
    isCredit: view.isCredit,
    upcomingCycle: view.upcomingCycle,
    drifts: view.drifts,
    reconciliations: view.reconciliations,
    title: view.title,
    backHref: view.backHref,
    statements: {
      items: statements,
      first: statements[0],
      isPending: statementsQuery.isPending,
      isError: statementsQuery.isError,
      error: statementsQuery.error,
      isFetching: statementsQuery.isFetching,
      hasNextPage: statementsQuery.hasNextPage,
      isFetchingNextPage: statementsQuery.isFetchingNextPage,
      onRetry: () => void statementsQuery.refetch(),
      onLoadMore: () => void statementsQuery.fetchNextPage(),
    },
    isPending: cardsQuery.isPending,
    isRetrying: cardsQuery.isFetching,
    loadErrorMessage: cardsQuery.error
      ? financeLoadErrorMessage(cardsQuery.error)
      : null,
    retry: () => void cardsQuery.refetch(),
    recalculatePending: recalculateBalance.isPending,
    onRecalculate,
  }
}
