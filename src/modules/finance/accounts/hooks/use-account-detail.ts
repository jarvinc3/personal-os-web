"use client"

import {
  accountMovementSources,
  buildAccountDetailView,
} from "@/src/modules/finance/accounts/lib/account-detail-view"
import { useAccounts } from "@/src/modules/finance/shared/hooks/use-accounts"
import { useCards } from "@/src/modules/finance/shared/hooks/use-cards"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/use-finance-enabled"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/use-institutions"
import {
  useFinanceIntegrity,
  useRecalculateBalance,
} from "@/src/modules/finance/shared/hooks/use-integrity"
import { useReconciliationStatus } from "@/src/modules/finance/shared/hooks/use-reconciliations"
import { allTransactionsQueryOptions } from "@/src/modules/finance/shared/hooks/use-transactions"
import {
  financeErrorMessage,
  financeLoadErrorMessage,
} from "@/src/modules/finance/shared/lib/finance-error"
import {
  isoMonthBounds,
  monthKeyFromDate,
} from "@/src/modules/finance/shared/lib/month-window"
import { recalculationPayload } from "@/src/modules/finance/shared/lib/integrity"
import type { FinanceBalanceDrift } from "@/src/modules/finance/shared/types/entities"
import { useUserTimeZone } from "@/src/modules/settings/hooks/use-user-time-zone"
import { appToast } from "@/src/shared/lib/app-toast"
import { useQueries } from "@tanstack/react-query"

/** Everything the account detail reads and derives from the finance queries. */
export function useAccountDetail(accountId: string) {
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const display = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  const accountsQuery = useAccounts(isEnabled)
  const institutionsQuery = useInstitutions(isEnabled)
  const cardsQuery = useCards(isEnabled)
  const integrityQuery = useFinanceIntegrity(isEnabled, { accountId })
  const recalculateBalance = useRecalculateBalance()

  const account =
    (accountsQuery.data ?? []).find((item) => item.id === accountId) ?? null
  const today = new Date()
  const monthBounds = isoMonthBounds(today.getFullYear(), today.getMonth() + 1)
  const timeZone = useUserTimeZone()
  const cards = cardsQuery.data ?? []
  const movementSources = accountMovementSources({ accountId, cards })
  const monthQueries = useQueries({
    queries: movementSources.map((source) => ({
      ...allTransactionsQueryOptions({ ...monthBounds, ...source }, timeZone),
      enabled: isEnabled,
    })),
  })
  const reconciliationStatusQuery = useReconciliationStatus(
    isEnabled,
    monthKeyFromDate(new Date())
  )
  const view = buildAccountDetailView({
    accountId,
    account,
    movementSources,
    monthTransactions: monthQueries.map((query) => query.data ?? []),
    drifts: integrityQuery.data?.drifts ?? [],
    reconciliationItems: reconciliationStatusQuery.data?.items ?? [],
    display,
    today,
  })

  function onRecalculate(drift: FinanceBalanceDrift) {
    recalculateBalance.mutate(recalculationPayload(drift), {
      onSuccess: () => appToast.success({ text1: "Saldo corregido" }),
      onError: (error) => appToast.error({ text1: financeErrorMessage(error) }),
    })
  }

  return {
    ...view,
    account,
    institutions: institutionsQuery.data ?? [],
    isEnabled,
    baseCurrency: config.baseCurrency,
    isPending: accountsQuery.isPending,
    isRetrying: accountsQuery.isFetching,
    loadErrorMessage: accountsQuery.error
      ? financeLoadErrorMessage(accountsQuery.error)
      : null,
    retry: () => void accountsQuery.refetch(),
    recalculatePending: recalculateBalance.isPending,
    onRecalculate,
  }
}
