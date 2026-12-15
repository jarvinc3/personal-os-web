"use client"

import { Money } from "@/src/modules/finance/shared/components/money"
import {
  parseFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { BanknoteArrowDownIcon, BanknoteArrowUpIcon } from "lucide-react"

type MonthFlowSummaryProps = {
  income: string | number | null | undefined
  expenses: string | number | null | undefined
  display: FinanceMoneyDisplay
  /** While the summary loads, both amounts show a skeleton of their size. */
  pending?: boolean
}

function negateMoney(value: string | number | null | undefined) {
  const amount = parseFinanceMoney(value)
  return amount === null ? null : -amount
}

/**
 * Income and expenses of the month as a pair of tiles. Home and Movements show
 * the same block, so both read the same amounts with the same sign and color.
 */
export function MonthFlowSummary({
  income,
  expenses,
  display,
  pending = false,
}: MonthFlowSummaryProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <div
        aria-label="Ingresos del mes"
        className="relative flex items-center justify-start rounded-2xl border border-border bg-card px-3 py-2"
      >
        <div className="flex flex-col gap-1">
          <p className="text-xs text-muted-foreground">Ingresos</p>
          <div className="text-sm font-semibold tabular-nums">
            {pending ? (
              <Skeleton className="h-4 w-16" aria-hidden />
            ) : (
              <Money
                value={pending ? null : income}
                display={display}
                showSign
                tone="auto"
              />
            )}
          </div>
        </div>
        <BanknoteArrowUpIcon
          className="absolute top-1/2 right-2 size-4 -translate-y-1/2 text-success"
          aria-hidden="true"
        />
      </div>
      <div
        aria-label="Gastos del mes"
        className="relative flex items-center justify-end rounded-2xl border border-border bg-card px-3 py-2 text-right"
      >
        <BanknoteArrowDownIcon
          className="absolute top-1/2 left-2 size-4 -translate-y-1/2 text-destructive"
          aria-hidden="true"
        />
        <div className="flex flex-col gap-1">
          <p className="text-xs text-muted-foreground">Gastos</p>
          <div className="flex justify-end text-sm font-semibold tabular-nums">
            {pending ? (
              <Skeleton className="h-4 w-16" aria-hidden />
            ) : (
              <Money
                value={pending ? null : negateMoney(expenses)}
                display={display}
                showSign
                tone="auto"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
