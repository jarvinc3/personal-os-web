"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useRef } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  financeErrorMessage,
  financeLoadErrorMessage,
} from "@/src/modules/finance/shared/lib/query/finance-error"
import { FINANCE_TRANSACTIONS_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"
import { FinanceMonthSection } from "@/src/modules/finance/transactions/components/transactions-list/month-section"
import { TransactionsChrome } from "@/src/modules/finance/transactions/components/transactions-list/transactions-chrome"
import { TransactionsFab } from "@/src/modules/finance/transactions/components/transactions-list/transactions-fab"
import { useTransactionsList } from "@/src/modules/finance/transactions/hooks/use-transactions-list"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

type FinanceTransactionsListProps = {
  enabled: boolean
  display: FinanceMoneyDisplay
}

export function FinanceTransactionsList({
  enabled,
  display,
}: FinanceTransactionsListProps) {
  const chromeRef = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<HTMLDivElement>(null)
  const {
    ledger,
    scroll,
    categories,
    hasTargets,
    canTransfer,
    timeline,
    activeMonth,
    timelineQuery,
    commitmentsByMonth,
    commitmentsError,
    loansQuery,
    upcomingQuery,
  } = useTransactionsList({ enabled, display, chromeRef, timelineRef })
  const queryClient = useQueryClient()

  return (
    <div className="-mx-4 flex flex-col bg-card md:mx-0 md:bg-background">
      <TransactionsChrome
        chromeRef={chromeRef}
        enabled={enabled}
        display={display}
        categories={categories}
        months={ledger.months}
        activeMonthKey={ledger.activeMonthKey}
        currentMonthKey={ledger.currentMonthKey}
        activeMonth={activeMonth}
        onSelectMonth={scroll.scrollToMonth}
      />

      {timelineQuery.isError ? (
        <ErrorState
          message={financeLoadErrorMessage(timelineQuery.error)}
          onRetry={() => {
            void queryClient.invalidateQueries({
              queryKey: FINANCE_TRANSACTIONS_QUERY_KEY,
            })
          }}
          isRetrying={timelineQuery.isFetching}
        />
      ) : null}

      {commitmentsError ? (
        <ErrorState
          message={financeErrorMessage(commitmentsError)}
          onRetry={() => {
            void loansQuery.refetch()
            void upcomingQuery.refetch()
          }}
          isRetrying={loansQuery.isFetching || upcomingQuery.isFetching}
        />
      ) : null}

      {timelineQuery.isPending && timelineQuery.items.length === 0 ? (
        <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      ) : null}

      <div ref={timelineRef} className="flex flex-col">
        {timeline.map((month) => (
          <FinanceMonthSection
            key={month.key}
            month={month}
            categories={categories}
            display={display}
            isActive={month.key === ledger.activeMonthKey}
            scheduled={commitmentsByMonth.get(month.key) ?? []}
            stickyOffset={scroll.timelineOffset}
          />
        ))}
      </div>

      <TransactionsFab
        enabled={enabled}
        hasTargets={hasTargets}
        canTransfer={canTransfer}
        isFetching={timelineQuery.isFetching}
      />
    </div>
  )
}
