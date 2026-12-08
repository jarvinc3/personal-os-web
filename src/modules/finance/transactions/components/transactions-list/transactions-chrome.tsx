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
import { FinanceTransactionSearch } from "@/src/modules/finance/transactions/components/transactions-list/transaction-search"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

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
}: TransactionsChromeProps) {
  const router = useRouter()

  return (
    <div
      ref={chromeRef}
      className="sticky top-0 z-30 flex flex-col gap-3 rounded-b-2xl border-b border-border/70 bg-background pb-2 shadow-sm md:border-none"
    >
      <FinanceTransactionSearch
        enabled={enabled}
        display={display}
        categories={categories}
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
