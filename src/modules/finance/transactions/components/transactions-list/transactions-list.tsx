"use client"

import { useRouter } from "next/navigation"
import { useRef } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { TransactionsListBody } from "@/src/modules/finance/transactions/components/transactions-list/body/transactions-list-body"
import { TransactionsActionOverlays } from "@/src/modules/finance/transactions/components/transactions-list/row-actions/transactions-action-overlays"
import { TransactionFilterSheet } from "@/src/modules/finance/transactions/components/transactions-list/transaction-filter-sheet"
import { TransactionSearchCommand } from "@/src/modules/finance/transactions/components/transactions-list/transaction-search/transaction-search-command"
import { TransactionsChrome } from "@/src/modules/finance/transactions/components/transactions-list/transactions-chrome"
import { TransactionsSelectionLayer } from "@/src/modules/finance/transactions/components/transactions-list/transactions-selection-layer"
import { transactionSelectionActions } from "@/src/modules/finance/transactions/components/transactions-list/transactions-selection-bar"
import { useTransactionBulkActions } from "@/src/modules/finance/transactions/hooks/use-transaction-bulk-actions"
import { useTransactionRowActions } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"
import { useTransactionSelection } from "@/src/modules/finance/transactions/hooks/use-transaction-selection"
import { useTransactionsList } from "@/src/modules/finance/transactions/hooks/use-transactions-list"
import { selectedTransactions } from "@/src/modules/finance/transactions/lib/transaction/selection/transaction-selection"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useRegisterTabBarSelection } from "@/src/shared/context/tab-bar-context"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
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
  const router = useRouter()
  const searchSheet = useSheetParam(FINANCE_SHEET_KEYS.transactionSearch)
  const filtersSheet = useSheetParam(FINANCE_SHEET_KEYS.transactionFilters)
  const list = useTransactionsList({ enabled, display, chromeRef, timelineRef })
  const {
    ledger,
    accounts,
    cards,
    categories,
    filters,
    setFilters,
    activeFilterCount,
    activeMonth,
    timelineQuery,
  } = list

  const selection = useTransactionSelection()
  const selected = selectedTransactions(
    timelineQuery.items,
    selection.selectedIds
  )
  const bulk = useTransactionBulkActions({ selected, selection })
  const rowActions = useTransactionRowActions()
  const running = bulk.runningAction !== null

  useRegisterTabBarSelection(
    selection.active
      ? {
          count: selected.length,
          actions: transactionSelectionActions({
            availability: bulk.availability,
            running,
            onRequest: bulk.request,
          }),
          onExit: selection.exit,
          exitDisabled: running,
        }
      : null
  )

  return (
    <div
      className={cn(
        "-mx-4 flex flex-col bg-card md:mx-0 md:bg-background",
        // La selección vive en el tab bar: deja aire para no tapar la última fila.
        selection.active &&
          "pb-[calc(8rem+env(safe-area-inset-bottom))] md:pb-28"
      )}
    >
      <TransactionsChrome
        chromeRef={chromeRef}
        display={display}
        activeDate={ledger.pickerDate}
        activeMonth={activeMonth}
        activeFilterCount={activeFilterCount}
        onChangeDate={ledger.changePickerDate}
        onConfirmDate={ledger.selectDate}
        onSelectMonth={ledger.selectMonth}
        onOpenSearch={() => searchSheet.setOpen(true)}
        onOpenFilters={() => filtersSheet.setOpen(true)}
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

      <TransactionsListBody
        enabled={enabled}
        display={display}
        list={list}
        selection={selection}
        rowActions={rowActions}
        chromeRef={chromeRef}
        timelineRef={timelineRef}
      />

      <TransactionsSelectionLayer bulk={bulk} count={selected.length} />

      <TransactionsActionOverlays rowActions={rowActions} display={display} />

      <TransactionSearchCommand
        open={searchSheet.open}
        onOpenChange={searchSheet.setOpen}
        enabled={enabled}
        display={display}
        categories={categories}
        rowActions={rowActions}
        closeOnSelect={false}
        onSelect={(id) => router.replace(APP_ROUTES.app.financeTransaction(id))}
      />

      <TransactionFilterSheet
        open={filtersSheet.open}
        onOpenChange={filtersSheet.setOpen}
        enabled={enabled}
        filters={filters}
        accounts={accounts}
        cards={cards}
        categories={categories}
        display={display}
        onApply={setFilters}
      />
    </div>
  )
}
