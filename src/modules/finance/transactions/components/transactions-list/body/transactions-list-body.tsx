"use client"

import { useQueryClient } from "@tanstack/react-query"
import type { RefObject } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { FINANCE_TRANSACTIONS_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"
import { CurrentMonthJumpButton } from "@/src/modules/finance/transactions/components/transactions-list/current-month-jump-button"
import { FinanceMonthSection } from "@/src/modules/finance/transactions/components/transactions-list/month-section"
import { TransactionsFab } from "@/src/modules/finance/transactions/components/transactions-list/transactions-fab"
import { TransactionsListFeedback } from "@/src/modules/finance/transactions/components/transactions-list/transactions-list-feedback"
import type { TransactionRowActions } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"
import type { TransactionsListModel } from "@/src/modules/finance/transactions/hooks/use-transactions-list"
import type { TransactionSelectionMode } from "@/src/modules/finance/transactions/hooks/use-transaction-selection"

type TransactionsListBodyProps = {
  enabled: boolean
  display: FinanceMoneyDisplay
  list: TransactionsListModel
  selection: TransactionSelectionMode
  rowActions: TransactionRowActions
  chromeRef: RefObject<HTMLDivElement | null>
  timelineRef: RefObject<HTMLDivElement | null>
}

export function TransactionsListBody({
  enabled,
  display,
  list,
  selection,
  rowActions,
  chromeRef,
  timelineRef,
}: TransactionsListBodyProps) {
  const queryClient = useQueryClient()
  const {
    ledger,
    scroll,
    categories,
    hasTargets,
    canTransfer,
    hasActiveFilters,
    timeline,
    timelineQuery,
    commitmentsError,
    loansQuery,
    upcomingQuery,
  } = list
  const hasTimelineRows = timeline.some((month) =>
    month.weeks.some((week) => week.days.length > 0)
  )
  const noFilteredMovements =
    hasActiveFilters &&
    !timelineQuery.isError &&
    !timelineQuery.isPending &&
    !timelineQuery.isFetching &&
    !hasTimelineRows

  return (
    <>
      <TransactionsListFeedback
        timeline={{
          failed: timelineQuery.isError,
          error: timelineQuery.error,
          retrying: timelineQuery.isFetching,
        }}
        commitments={{
          failed: Boolean(commitmentsError),
          error: commitmentsError,
          retrying:
            !hasActiveFilters &&
            (loansQuery.isFetching || upcomingQuery.isFetching),
        }}
        skeleton={timelineQuery.isPending && timelineQuery.items.length === 0}
        noFilteredMovements={noFilteredMovements}
        onClearFilters={list.clearFilters}
        onRetryTimeline={() => {
          void queryClient.invalidateQueries({
            queryKey: FINANCE_TRANSACTIONS_QUERY_KEY,
          })
        }}
        onRetryCommitments={() => {
          void loansQuery.refetch()
          void upcomingQuery.refetch()
        }}
      />

      <div ref={timelineRef} className="flex flex-col">
        {noFilteredMovements
          ? null
          : timeline.map((month) => (
              <FinanceMonthSection
                key={month.key}
                month={month}
                categories={categories}
                display={display}
                isActive={month.key === ledger.activeMonthKey}
                selection={selection}
                rowActions={rowActions}
                stickyOffset={scroll.timelineOffset}
              />
            ))}
      </div>

      {selection.active ? null : (
        <>
          <CurrentMonthJumpButton
            activeMonthKey={ledger.activeMonthKey}
            currentMonthKey={ledger.currentMonthKey}
            chromeRef={chromeRef}
            onJump={ledger.goToCurrentMonth}
          />
          <TransactionsFab
            enabled={enabled}
            hasTargets={hasTargets}
            canTransfer={canTransfer}
            isFetching={timelineQuery.isFetching}
          />
        </>
      )}
    </>
  )
}
