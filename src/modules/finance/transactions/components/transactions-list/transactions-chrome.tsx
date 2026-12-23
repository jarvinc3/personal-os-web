"use client"

import type { RefObject } from "react"

import { MonthFlowSummary } from "@/src/modules/finance/shared/components/month-flow-summary"
import type { TimelineMonth } from "@/src/modules/finance/shared/lib/ledger/timeline/group-transactions-timeline"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { MonthPicker } from "@/src/shared/components/forms/month-picker"
import { Button } from "@/src/shared/components/ui/button"
import { SearchIcon, SlidersHorizontalIcon } from "lucide-react"

type TransactionsChromeProps = {
  chromeRef: RefObject<HTMLDivElement | null>
  display: FinanceMoneyDisplay
  activeDate: Date
  activeMonth: TimelineMonth | undefined
  activeFilterCount: number
  onChangeDate: (date: Date) => void
  onConfirmDate: (date: Date) => void
  onSelectMonth: (date: Date) => void
  onOpenSearch: () => void
  onOpenFilters: () => void
}

export function TransactionsChrome({
  chromeRef,
  display,
  activeDate,
  activeMonth,
  activeFilterCount,
  onChangeDate,
  onConfirmDate,
  onSelectMonth,
  onOpenSearch,
  onOpenFilters,
}: TransactionsChromeProps) {
  const filtersActive = activeFilterCount > 0

  return (
    <div
      ref={chromeRef}
      className="sticky top-0 z-30 flex flex-col gap-3 rounded-b-2xl border-b border-border/70 bg-background pb-2 shadow-sm md:border-none"
    >
      <div className="mx-2 flex min-w-0 items-center gap-2 md:mx-0">
        <MonthPicker
          className="min-w-0 flex-1"
          value={activeDate}
          onChange={onChangeDate}
          onConfirm={onConfirmDate}
          onSelectMonth={onSelectMonth}
          locale={display.locale}
          variant="default"
          align="start"
          showNavControls={false}
        />
        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-10 rounded-full"
            aria-label="Buscar movimientos"
            onClick={onOpenSearch}
          >
            <SearchIcon aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant={filtersActive ? "default" : "outline"}
            size="icon"
            className="relative size-10 rounded-full"
            aria-label={
              filtersActive
                ? `Filtrar movimientos (${activeFilterCount} activos)`
                : "Filtrar movimientos"
            }
            onClick={onOpenFilters}
          >
            <SlidersHorizontalIcon aria-hidden="true" />
            {filtersActive ? (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground ring-2 ring-background"
              >
                {activeFilterCount}
              </span>
            ) : null}
          </Button>
        </div>
      </div>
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
