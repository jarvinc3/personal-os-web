"use client"

import { endOfMonth, format } from "date-fns"
import { useMemo } from "react"
import type { RefObject } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useCards } from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import { useLoans } from "@/src/modules/finance/shared/hooks/instruments/use-loans"
import { useSubscriptionsUpcoming } from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import { useTimelineTransactions } from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import { buildTimelineMonths } from "@/src/modules/finance/shared/lib/ledger/timeline/group-transactions-timeline"
import { todayDateInput } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import {
  groupCommitmentsByMonth,
  loanCommitments,
  subscriptionCommitments,
} from "@/src/modules/finance/transactions/lib/transaction/scheduled-commitments"
import { useTimelineMonths } from "@/src/modules/finance/transactions/hooks/use-timeline-months"
import { useTimelineScroll } from "@/src/modules/finance/transactions/hooks/use-timeline-scroll"
import { useWeekStartsOn } from "@/src/modules/settings/hooks/use-week-starts-on"

type TransactionsListInput = {
  enabled: boolean
  display: FinanceMoneyDisplay
  chromeRef: RefObject<HTMLDivElement | null>
  timelineRef: RefObject<HTMLDivElement | null>
}

export function useTransactionsList({
  enabled,
  display,
  chromeRef,
  timelineRef,
}: TransactionsListInput) {
  const ledger = useTimelineMonths()
  const accountsQuery = useAccounts(enabled)
  const categoriesQuery = useCategories(enabled)
  const cardsQuery = useCards(enabled)
  const loansQuery = useLoans(enabled)
  const today = todayDateInput()
  const rangeStartDay = format(ledger.range.from, "yyyy-MM-dd")
  const rangeEndDay = format(endOfMonth(ledger.range.to), "yyyy-MM-dd")
  const upcomingFrom = rangeStartDay > today ? rangeStartDay : today
  const hasUpcomingWindow = upcomingFrom <= rangeEndDay
  const upcomingQuery = useSubscriptionsUpcoming(enabled && hasUpcomingWindow, {
    from: upcomingFrom,
    to: rangeEndDay,
  })

  const commitments = useMemo(
    () => [
      ...loanCommitments({
        loans: loansQuery.data ?? [],
        fromDate: today,
      }),
      ...subscriptionCommitments(upcomingQuery.data?.items ?? []),
    ],
    [loansQuery.data, upcomingQuery.data?.items, today]
  )
  const commitmentsByMonth = useMemo(
    () => groupCommitmentsByMonth(commitments),
    [commitments]
  )
  const commitmentsError = loansQuery.error ?? upcomingQuery.error
  const accounts = accountsQuery.data ?? []
  const cards = cardsQuery.data ?? []
  const categories = categoriesQuery.data ?? []
  const hasTargets = accounts.length > 0 || cards.length > 0
  const canTransfer = accounts.length + cards.length >= 2

  const timelineQuery = useTimelineTransactions(
    enabled,
    ledger.years,
    {},
    ledger.currentMonthKey
  )
  const weekStartsOn = useWeekStartsOn()
  const timeline = useMemo(
    () =>
      buildTimelineMonths({
        months: ledger.months,
        items: timelineQuery.items,
        commitmentsByMonth,
        weekStartsOn,
        locale: display.locale,
      }),
    [
      ledger.months,
      timelineQuery.items,
      commitmentsByMonth,
      weekStartsOn,
      display.locale,
    ]
  )
  const activeMonth = timeline.find(
    (month) => month.key === ledger.activeMonthKey
  )
  const scroll = useTimelineScroll({
    chromeRef,
    timelineRef,
    months: ledger.months,
    activeMonthKey: ledger.activeMonthKey,
    landingMonthKey: ledger.landingMonthKey,
    userTookOver: ledger.userTookOver,
    userTookOverRef: ledger.userTookOverRef,
    followScrolledMonth: ledger.followScrolledMonth,
    markUserTookOver: ledger.markUserTookOver,
    scrollRequest: ledger.scrollRequest,
    onScrollRequestDone: ledger.clearScrollRequest,
    timelineLength: timeline.length,
    itemCount: timelineQuery.items.length,
  })

  return {
    ledger,
    scroll,
    accounts,
    cards,
    categories,
    hasTargets,
    canTransfer,
    timeline,
    activeMonth,
    timelineQuery,
    commitmentsError,
    loansQuery,
    upcomingQuery,
  }
}
