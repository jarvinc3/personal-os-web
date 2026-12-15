"use client"

import { ChartPieIcon } from "lucide-react"

import type { BudgetDetailState } from "@/src/modules/finance/budgets/hooks/use-budget-detail"
import { FinanceProgressHero } from "@/src/modules/finance/shared/components/layout/progress-hero"
import { Money } from "@/src/modules/finance/shared/components/money"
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
      metricValue={<Money value={budget.amountSpent} display={display} />}
      progress={state.progress}
      progressLabel="Gastado del presupuesto"
      startCaption={`${Math.round(state.progress)}% del tope`}
      endCaption={
        state.carriedOver !== 0 ? (
          <>
            Tope efectivo{" "}
            <Money value={state.effectiveLimit} display={display} />
          </>
        ) : (
          <>
            Tope <Money value={budget.amountLimit} display={display} />
          </>
        )
      }
      footnote={
        <>
          {state.remaining < 0 ? (
            <>
              Excedido en{" "}
              <Money value={Math.abs(state.remaining)} display={display} />
            </>
          ) : (
            <>
              Quedan <Money value={state.remaining} display={display} />
            </>
          )}
          {` · alerta al ${budget.alertThresholdPct}%`}
          {state.carriedOver !== 0 ? (
            <>
              {" · arrastre "}
              <Money value={state.carriedOver} display={display} />
            </>
          ) : null}
        </>
      }
    />
  )
}
