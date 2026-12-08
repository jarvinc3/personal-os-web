"use client"

import { CalendarDaysIcon, TagsIcon } from "lucide-react"

import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import { CalendarBreakdown } from "@/src/modules/finance/subscriptions/components/calendar/calendar-breakdown"
import { CalendarGrid } from "@/src/modules/finance/subscriptions/components/calendar/calendar-grid"
import { CalendarRemainingSection } from "@/src/modules/finance/subscriptions/components/calendar/calendar-remaining-section"
import { useSubscriptionsCalendarScreen } from "@/src/modules/finance/subscriptions/hooks/use-subscriptions-calendar-screen"
import { subscriptionMonthLabel } from "@/src/modules/finance/subscriptions/lib/subscription-calendar"
import { FinanceMonthPicker } from "@/src/modules/finance/transactions"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

export function SubscriptionsCalendarScreen() {
  return (
    <FinanceGate>
      <SubscriptionsCalendarBody />
    </FinanceGate>
  )
}

function SubscriptionsCalendarBody() {
  const calendar = useSubscriptionsCalendarScreen()
  const { display, chargesQuery, breakdownQuery, summaryQuery } = calendar

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3">
        <div className="flex flex-col items-center gap-1">
          <p className="text-lg font-semibold">
            {subscriptionMonthLabel({
              year: calendar.parsedMonth.year,
              month: calendar.parsedMonth.month,
            })}
          </p>
          <p className="text-sm text-muted-foreground">
            {calendar.summaryLabel}
          </p>
        </div>
        <FinanceMonthPicker
          months={calendar.months}
          activeMonthKey={calendar.month}
          currentMonthKey={calendar.currentMonthKey}
          locale={display.locale}
          onSelect={calendar.setMonth}
        />
        {chargesQuery.isError ? (
          <ErrorState
            message={financeErrorMessage(chargesQuery.error)}
            onRetry={() => void chargesQuery.refetch()}
            isRetrying={chargesQuery.isFetching}
          />
        ) : null}
        <AsyncRegion
          pending={chargesQuery.isPending && !chargesQuery.data}
          pendingFallback={
            <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          }
          empty={false}
          emptyFallback={null}
        >
          <CalendarGrid
            weeks={calendar.weeks}
            windowDays={calendar.windowDays}
          />
        </AsyncRegion>
      </section>

      <CalendarRemainingSection
        charges={calendar.restOfMonth}
        display={display}
        today={calendar.today}
        windowDays={calendar.windowDays}
      />

      <SummarySection title="Distribución por categoría" icon={TagsIcon}>
        {breakdownQuery.isError ? (
          <ErrorState
            message={financeErrorMessage(breakdownQuery.error)}
            onRetry={() => void breakdownQuery.refetch()}
            isRetrying={breakdownQuery.isFetching}
          />
        ) : null}
        {summaryQuery.isError ? (
          <ErrorState
            message={financeErrorMessage(summaryQuery.error)}
            onRetry={() => void summaryQuery.refetch()}
            isRetrying={summaryQuery.isFetching}
          />
        ) : null}
        <AsyncRegion
          pending={breakdownQuery.isPending && !breakdownQuery.data}
          pendingFallback={
            <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
              {Array.from({ length: 3 }, (_, index) => (
                <Skeleton key={index} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          }
          empty={calendar.slices.length === 0}
          emptyFallback={
            <Empty className="py-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <TagsIcon />
                </EmptyMedia>
                <EmptyTitle>Sin suscripciones activas</EmptyTitle>
                <EmptyDescription>
                  No hay gasto que repartir por categoría.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          }
        >
          <CalendarBreakdown
            slices={calendar.slices}
            centerValue={formatFinanceMoney(
              summaryQuery.data?.monthlyCost ?? "0",
              display
            )}
          />
        </AsyncRegion>
      </SummarySection>
    </div>
  )
}
