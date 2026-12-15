"use client"

import { useMemo, useState } from "react"

import type { UseQueryResult } from "@tanstack/react-query"

import { useSubscriptionsUpcoming } from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import {
  isoMonthBounds,
  listYearMonths,
  monthKeyFromDate,
  parseMonthKey,
  type MonthKey,
  type YearMonth,
} from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSubscriptionUpcoming } from "@/src/modules/finance/shared/types/entities.types"
import {
  subscriptionCalendarWeeks,
  subscriptionMonthOverview,
  type SubscriptionCalendarWeek,
  type SubscriptionMonthOverview,
} from "@/src/modules/finance/subscriptions/lib/subscription-calendar"
import type { WeekStartsOn } from "@/src/modules/settings/types/profile.types"

const MONTH_CALENDAR_RADIUS = 6

type SubscriptionsCalendarInput = {
  isEnabled: boolean
  today: Date
  display: FinanceMoneyDisplay
  windowDays: number
  weekStartsOn: WeekStartsOn
}

export type SubscriptionsCalendarModel = {
  month: MonthKey
  setMonth: (month: MonthKey) => void
  months: YearMonth[]
  currentMonthKey: MonthKey
  weeks: SubscriptionCalendarWeek[]
  chargesQuery: UseQueryResult<FinanceSubscriptionUpcoming, Error>
  monthOverview: SubscriptionMonthOverview | null
}

export function useSubscriptionsCalendar({
  isEnabled,
  today,
  display,
  windowDays,
  weekStartsOn,
}: SubscriptionsCalendarInput): SubscriptionsCalendarModel {
  const currentMonthKey = monthKeyFromDate(today)
  const [month, setMonth] = useState<MonthKey>(currentMonthKey)
  const parsedMonth = useMemo(() => parseMonthKey(month), [month])
  const bounds = useMemo(
    () => isoMonthBounds(parsedMonth.year, parsedMonth.month),
    [parsedMonth]
  )
  const chargesQuery = useSubscriptionsUpcoming(isEnabled, {
    from: bounds.dateFrom,
    to: bounds.dateTo,
  })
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
  const monthOverview = useMemo(
    () =>
      chargesQuery.data
        ? subscriptionMonthOverview({
            charges: chargesQuery.data.items,
            baseCurrency: display.currency,
          })
        : null,
    [chargesQuery.data, display.currency]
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
    month,
    setMonth,
    months,
    currentMonthKey,
    weeks,
    chargesQuery,
    monthOverview,
  }
}
