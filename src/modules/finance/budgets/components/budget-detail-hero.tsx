"use client"

import { ChartPieIcon } from "lucide-react"

import type { BudgetDetailState } from "@/src/modules/finance/budgets/hooks/use-budget-detail"
import { FinanceProgressHero } from "@/src/modules/finance/shared/components/layout/progress-hero"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import { joinPlanningCaption } from "@/src/modules/finance/shared/lib/planning/planning-lists"

type BudgetDetailHeroProps = {
  state: BudgetDetailState
}

export function BudgetDetailHero({ state }: BudgetDetailHeroProps) {
  const { budget, display } = state
  if (!budget) {
    return null
  }

  return (
    <FinanceProgressHero
      accent={state.accent}
      media={
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/20 text-lg">
          {state.emoji ?? <ChartPieIcon className="size-6" />}
        </span>
      }
      title={state.budgetTitleText}
      badge={state.badge}
      subtitle={joinPlanningCaption(state.periodLabel, state.periodRange)}
      metricLabel="Gastado"
      metricValue={formatFinanceMoney(budget.amountSpent, display)}
      progress={state.progress}
      progressLabel="Gastado del presupuesto"
      startCaption={`${Math.round(state.progress)}% del tope`}
      endCaption={
        state.carriedOver !== 0
          ? `Tope efectivo ${formatFinanceMoney(state.effectiveLimit, display)}`
          : `Tope ${formatFinanceMoney(budget.amountLimit, display)}`
      }
      footnote={
        <>
          {state.remaining < 0
            ? `Excedido en ${formatFinanceMoney(Math.abs(state.remaining), display)}`
            : `Quedan ${formatFinanceMoney(state.remaining, display)}`}
          {` · alerta al ${budget.alertThresholdPct}%`}
          {state.carriedOver !== 0
            ? ` · arrastre ${formatFinanceMoney(state.carriedOver, display)}`
            : ""}
        </>
      }
    />
  )
}
