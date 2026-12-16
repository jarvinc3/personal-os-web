"use client"

import type { RefObject } from "react"
import { useRouter } from "next/navigation"

import { MonthFlowSummary } from "@/src/modules/finance/shared/components/month-flow-summary"
import type { TimelineMonth } from "@/src/modules/finance/shared/lib/ledger/timeline/group-transactions-timeline"
import type {
  MonthKey,
  YearMonth,
} from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { FinanceMonthPicker } from "@/src/modules/finance/transactions/components/transactions-list/month-picker"
import type { TransactionRowActions } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"
import { FinanceTransactionSearch } from "@/src/modules/finance/transactions/components/transactions-list/transaction-search"
import { selectionCountLabel } from "@/src/shared/components/shell/selection-action-bar"
import { Button } from "@/src/shared/components/ui/button"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { XIcon } from "lucide-react"

type TransactionsChromeProps = {
  chromeRef: RefObject<HTMLDivElement | null>
  enabled: boolean
  display: FinanceMoneyDisplay
  categories: FinanceCategory[]
  months: YearMonth[]
  activeMonthKey: MonthKey
  currentMonthKey: MonthKey
  activeMonth: TimelineMonth | undefined
  onSelectMonth: (key: MonthKey) => void
  rowActions: TransactionRowActions
  /** Resumen de la selección en la cabecera, mientras el modo está activo. */
  selection: { count: number; busy: boolean; onExit: () => void } | null
}

export function TransactionsChrome({
  chromeRef,
  enabled,
  display,
  categories,
  months,
  activeMonthKey,
  currentMonthKey,
  activeMonth,
  onSelectMonth,
  rowActions,
  selection,
}: TransactionsChromeProps) {
  const router = useRouter()

  return (
    <div
      ref={chromeRef}
      className="sticky top-0 z-30 flex flex-col gap-3 rounded-b-2xl border-b border-border/70 bg-background pb-2 shadow-sm md:border-none"
    >
      {selection ? (
        <div className="flex items-center justify-between gap-2 px-2 pt-1 md:px-0">
          <p aria-live="polite" className="text-sm font-semibold">
            {selectionCountLabel(selection.count)}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={selection.busy}
            onClick={selection.onExit}
          >
            <XIcon aria-hidden="true" />
            Salir
          </Button>
        </div>
      ) : null}
      <FinanceTransactionSearch
        enabled={enabled}
        display={display}
        categories={categories}
        rowActions={rowActions}
        onSelect={(id) => router.push(APP_ROUTES.app.financeTransaction(id))}
      />
      <FinanceMonthPicker
        months={months}
        activeMonthKey={activeMonthKey}
        currentMonthKey={currentMonthKey}
        locale={display.locale}
        onSelect={onSelectMonth}
      />
      <div className="mx-2 md:mx-0">
        <MonthFlowSummary
          income={activeMonth?.totals.income}
          expenses={activeMonth?.totals.expenses}
          display={display}
        />
      </div>
    </div>
  )
}
