"use client"

import { useMemo, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { usePageHeader } from "@/src/shared/hooks/use-page-header"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import {
  useSubscriptionAlerts,
  useSubscriptionSummary,
} from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import {
  subscriptionFiltersFromSearchParams,
  withSubscriptionFilters,
  type SubscriptionFilters,
} from "@/src/modules/finance/subscriptions/lib/subscription-filters"
import { subscriptionShortcutBadges } from "@/src/modules/finance/subscriptions/lib/subscription-display"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

export function useSubscriptionsScreen() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const [today] = useState(() => new Date())
  const filters = useMemo(
    () => subscriptionFiltersFromSearchParams(searchParams),
    [searchParams]
  )
  const display: FinanceMoneyDisplay = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  const subscriptionSheet = useSheetParam(FINANCE_SHEET_KEYS.subscription)
  const upcomingSheet = useSheetParam(FINANCE_SHEET_KEYS.subscriptionUpcoming)
  const alertsSheet = useSheetParam(FINANCE_SHEET_KEYS.subscriptionAlerts)
  const detectedSheet = useSheetParam(FINANCE_SHEET_KEYS.subscriptionDetected)
  const filtersSheet = useSheetParam(FINANCE_SHEET_KEYS.subscriptionFilters)

  const summaryQuery = useSubscriptionSummary(isEnabled)
  const alertsQuery = useSubscriptionAlerts(isEnabled)
  const summary = summaryQuery.data
  const windowDays =
    summary?.reminderWindowDays ?? config.subscriptions.reminderDaysBefore
  const badges = subscriptionShortcutBadges({
    summary,
    alertCount: alertsQuery.data?.length ?? 0,
  })

  usePageHeader({ variant: "primary", title: "Suscripciones" })

  function applyFilters(next: SubscriptionFilters) {
    const query = withSubscriptionFilters(searchParams.toString(), next)
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    })
  }

  return {
    isEnabled,
    config,
    display,
    today,
    filters,
    summaryQuery,
    summary,
    windowDays,
    badges,
    applyFilters,
    subscriptionSheet,
    upcomingSheet,
    alertsSheet,
    detectedSheet,
    filtersSheet,
  }
}
