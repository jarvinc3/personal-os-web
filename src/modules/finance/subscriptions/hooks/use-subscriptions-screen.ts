"use client"

import { useMemo, useState } from "react"

import { usePageHeader } from "@/src/shared/hooks/use-page-header"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import {
  useSubscriptionAlerts,
  useSubscriptionSummary,
} from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import { useSubscriptionsCalendar } from "@/src/modules/finance/subscriptions/hooks/use-subscriptions-calendar"
import { subscriptionShortcutBadges } from "@/src/modules/finance/subscriptions/lib/subscription-display"
import type { SubscriptionDraft } from "@/src/modules/finance/subscriptions/lib/subscription-form"
import { useWeekStartsOn } from "@/src/modules/settings/hooks/use-week-starts-on"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

export function useSubscriptionsScreen() {
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const [today] = useState(() => new Date())
  const [subscriptionDraft, setSubscriptionDraft] = useState<
    SubscriptionDraft | undefined
  >(undefined)
  const display = useMemo<FinanceMoneyDisplay>(
    () => ({
      currency: config.baseCurrency,
      showCents: config.display.showCents,
      compactNumbers: config.display.compactNumbers,
      locale: formatLocale,
    }),
    [
      config.baseCurrency,
      config.display.showCents,
      config.display.compactNumbers,
      formatLocale,
    ]
  )

  const subscriptionSheet = useSheetParam(FINANCE_SHEET_KEYS.subscription)
  const upcomingSheet = useSheetParam(FINANCE_SHEET_KEYS.subscriptionUpcoming)
  const alertsSheet = useSheetParam(FINANCE_SHEET_KEYS.subscriptionAlerts)
  const detectedSheet = useSheetParam(FINANCE_SHEET_KEYS.subscriptionDetected)
  const daySheet = useSheetParam(FINANCE_SHEET_KEYS.subscriptionDay)

  const summaryQuery = useSubscriptionSummary(isEnabled)
  const alertsQuery = useSubscriptionAlerts(isEnabled)
  const summary = summaryQuery.data
  const windowDays =
    summary?.reminderWindowDays ?? config.subscriptions.reminderDaysBefore
  const weekStartsOn = useWeekStartsOn(config.weekStartsOn)
  const calendar = useSubscriptionsCalendar({
    isEnabled,
    today,
    display,
    windowDays,
    weekStartsOn,
  })
  const badges = subscriptionShortcutBadges({
    summary,
    alertCount: alertsQuery.data?.length ?? 0,
  })

  usePageHeader({ variant: "primary", title: "Suscripciones" })

  function openNewSubscription(anchorDate?: string) {
    setSubscriptionDraft(anchorDate ? { anchorDate } : undefined)
    subscriptionSheet.setOpen(true, null)
  }

  return {
    isEnabled,
    display,
    today,
    summaryQuery,
    summary,
    windowDays,
    weekStartsOn,
    calendar,
    badges,
    subscriptionDraft,
    openNewSubscription,
    subscriptionSheet,
    upcomingSheet,
    alertsSheet,
    detectedSheet,
    daySheet,
  }
}
