"use client"

import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"

type WeeklySummaryTotalsProps = {
  expenses: string
  averageExpenses: string
  display: FinanceMoneyDisplay
}

export function WeeklySummaryTotals({
  expenses,
  averageExpenses,
  display,
}: WeeklySummaryTotalsProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="flex flex-col gap-1 rounded-xl bg-card/50 px-3 py-2">
        <p className="text-xs text-muted-foreground">Gastos de la semana</p>
        <p className="text-sm font-semibold tabular-nums">
          <Money value={expenses} display={display} />
        </p>
      </div>
      <div className="flex flex-col gap-1 rounded-xl bg-card/50 px-3 py-2">
        <p className="text-xs text-muted-foreground">Promedio semanal</p>
        <p className="text-sm font-semibold tabular-nums">
          <Money value={averageExpenses} display={display} />
        </p>
      </div>
    </div>
  )
}
