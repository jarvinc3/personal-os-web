"use client"

import { useMemo, useState } from "react"

import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import {
  useSubscriptionSummary,
  useSubscriptionsBreakdown,
  useSubscriptionsUpcoming,
} from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import {
  isoMonthBounds,
  listYearMonths,
  monthKeyFromDate,
  parseMonthKey,
  type MonthKey,
} from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import { buildSubscriptionSlices } from "@/src/modules/finance/subscriptions/lib/subscription-view"
import {
  subscriptionCalendarWeeks,
  subscriptionChargeSummary,
  subscriptionChargeSummaryLabel,
  subscriptionRestOfMonth,
} from "@/src/modules/finance/subscriptions/lib/subscription-calendar"
import { useWeekStartsOn } from "@/src/modules/settings/hooks/use-week-starts-on"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"

const MONTH_CALENDAR_RADIUS = 6

export function useSubscriptionsCalendarScreen() {
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const [today] = useState(() => new Date())
  const [month, setMonth] = useState<MonthKey>(monthKeyFromDate(today))
  const windowDays = config.subscriptions.reminderDaysBefore
  const weekStartsOn = useWeekStartsOn(config.weekStartsOn)
  const display = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  const handleBack = useBackTo(APP_ROUTES.app.financeSubscriptions)

  usePageHeader({
    variant: "secondary",
    title: "Calendario",
    onBack: handleBack,
  })

  const parsedMonth = useMemo(() => parseMonthKey(month), [month])
  const bounds = useMemo(
    () => isoMonthBounds(parsedMonth.year, parsedMonth.month),
    [parsedMonth]
  )
  const chargesQuery = useSubscriptionsUpcoming(isEnabled, {
    from: bounds.dateFrom,
    to: bounds.dateTo,
  })
  const breakdownQuery = useSubscriptionsBreakdown(isEnabled, "category")
  const summaryQuery = useSubscriptionSummary(isEnabled)
  const charges = useMemo(
    () => chargesQuery.data?.items ?? [],
    [chargesQuery.data]
  )
  const weeks = useMemo(
    () =>
      subscriptionCalendarWeeks({
        year: parsedMonth.year,
        month: parsedMonth.month,
        charges,
        today,
        windowDays,
        weekStartsOn,
      }),
    [parsedMonth, charges, today, windowDays, weekStartsOn]
  )
  const summaryLabel = subscriptionChargeSummaryLabel({
    locale: formatLocale,
    summary: subscriptionChargeSummary({
      charges,
      baseCurrency: display.currency,
    }),
    showCents: display.showCents,
  })
  const slices = buildSubscriptionSlices(
    breakdownQuery.data?.items ?? [],
    display
  )
  const months = useMemo(
    () =>
      listYearMonths(
        new Date(
          today.getFullYear(),
          today.getMonth() - MONTH_CALENDAR_RADIUS,
          1
        ),
        new Date(
          today.getFullYear(),
          today.getMonth() + MONTH_CALENDAR_RADIUS,
          1
        )
      ),
    [today]
  )

  return {
    isEnabled,
    display,
    today,
    month,
    setMonth,
    months,
    currentMonthKey: monthKeyFromDate(today),
    parsedMonth,
    windowDays,
    weeks,
    summaryLabel,
    restOfMonth: subscriptionRestOfMonth(charges, today),
    slices,
    chargesQuery,
    breakdownQuery,
    summaryQuery,
  }
}
