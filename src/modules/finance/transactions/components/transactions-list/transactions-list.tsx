"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useRef } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { FINANCE_TRANSACTIONS_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"
import { FinanceMonthSection } from "@/src/modules/finance/transactions/components/transactions-list/month-section"
import { TransactionsActionOverlays } from "@/src/modules/finance/transactions/components/transactions-list/row-actions/transactions-action-overlays"
import { TransactionsChrome } from "@/src/modules/finance/transactions/components/transactions-list/transactions-chrome"
import { TransactionsFab } from "@/src/modules/finance/transactions/components/transactions-list/transactions-fab"
import { TransactionsListFeedback } from "@/src/modules/finance/transactions/components/transactions-list/transactions-list-feedback"
import { TransactionsSelectionLayer } from "@/src/modules/finance/transactions/components/transactions-list/transactions-selection-layer"
import { useTransactionBulkActions } from "@/src/modules/finance/transactions/hooks/use-transaction-bulk-actions"
import { useTransactionRowActions } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"
import { useTransactionSelection } from "@/src/modules/finance/transactions/hooks/use-transaction-selection"
import { useTransactionsList } from "@/src/modules/finance/transactions/hooks/use-transactions-list"
import { selectedTransactions } from "@/src/modules/finance/transactions/lib/transaction/selection/transaction-selection"
import { cn } from "@/src/shared/lib/utils"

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

  const selection = useTransactionSelection()
  const selected = selectedTransactions(
    timelineQuery.items,
    selection.selectedIds
  )
  const bulk = useTransactionBulkActions({ selected, selection })
  const rowActions = useTransactionRowActions()

  return (
    <div
      className={cn(
        "-mx-4 flex flex-col bg-card md:mx-0 md:bg-background",
        // La barra de selección queda fija: deja aire para no tapar la última fila.
        selection.active && "pb-32 md:pb-24"
      )}
    >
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
        rowActions={rowActions}
        selection={
          selection.active
            ? {
                count: selected.length,
                busy: bulk.runningAction !== null,
                onExit: selection.exit,
              }
            : null
        }
      />

      <TransactionsListFeedback
        timeline={{
          failed: timelineQuery.isError,
          error: timelineQuery.error,
          retrying: timelineQuery.isFetching,
        }}
        commitments={{
          failed: Boolean(commitmentsError),
          error: commitmentsError,
          retrying: loansQuery.isFetching || upcomingQuery.isFetching,
        }}
        skeleton={timelineQuery.isPending && timelineQuery.items.length === 0}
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
        {timeline.map((month) => (
          <FinanceMonthSection
            key={month.key}
            month={month}
            categories={categories}
            display={display}
            isActive={month.key === ledger.activeMonthKey}
            scheduled={commitmentsByMonth.get(month.key) ?? []}
            selection={selection}
            rowActions={rowActions}
            stickyOffset={scroll.timelineOffset}
          />
        ))}
      </div>

      {selection.active ? null : (
        <TransactionsFab
          enabled={enabled}
          hasTargets={hasTargets}
          canTransfer={canTransfer}
          isFetching={timelineQuery.isFetching}
        />
      )}

      <TransactionsSelectionLayer
        selection={selection}
        bulk={bulk}
        count={selected.length}
      />

      <TransactionsActionOverlays rowActions={rowActions} display={display} />
    </div>
  )
}
