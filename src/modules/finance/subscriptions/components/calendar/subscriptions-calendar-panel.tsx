"use client"

import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { CalendarGrid } from "@/src/modules/finance/subscriptions/components/calendar/calendar-grid"
import { CalendarSkeleton } from "@/src/modules/finance/subscriptions/components/calendar/calendar-skeleton"
import type { SubscriptionsCalendarModel } from "@/src/modules/finance/subscriptions/hooks/use-subscriptions-calendar"
import { FinanceMonthPicker } from "@/src/modules/finance/transactions"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import type { WeekStartsOn } from "@/src/modules/settings/types/profile.types"

type SubscriptionsCalendarPanelProps = {
  calendar: Pick<
    SubscriptionsCalendarModel,
    | "month"
    | "months"
    | "currentMonthKey"
    | "weeks"
    | "chargesQuery"
    | "setMonth"
  >
  display: FinanceMoneyDisplay
  weekStartsOn: WeekStartsOn
  selectedDate: string | null
  onSelectDay: (date: string) => void
}

export function SubscriptionsCalendarPanel({
  calendar,
  display,
  weekStartsOn,
  selectedDate,
  onSelectDay,
}: SubscriptionsCalendarPanelProps) {
  return (
    <section className="flex flex-col gap-3">
      <FinanceMonthPicker
        months={calendar.months}
        activeMonthKey={calendar.month}
        currentMonthKey={calendar.currentMonthKey}
        locale={display.locale}
        onSelect={calendar.setMonth}
      />
      {calendar.chargesQuery.isError ? (
        <ErrorState
          message={financeErrorMessage(calendar.chargesQuery.error)}
          onRetry={() => void calendar.chargesQuery.refetch()}
          isRetrying={calendar.chargesQuery.isFetching}
        />
      ) : null}
      <AsyncRegion
        pending={calendar.chargesQuery.isPending && !calendar.chargesQuery.data}
        pendingFallback={<CalendarSkeleton />}
        empty={false}
        emptyFallback={null}
      >
        <div className="mx-auto w-full max-w-2xl">
          <CalendarGrid
            weeks={calendar.weeks}
            weekStartsOn={weekStartsOn}
            selectedDate={selectedDate}
            onSelectDay={onSelectDay}
            locale={display.locale}
          />
        </div>
      </AsyncRegion>
    </section>
  )
}
