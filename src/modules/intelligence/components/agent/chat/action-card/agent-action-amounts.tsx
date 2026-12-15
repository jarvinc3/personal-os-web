"use client"

import {
  Money,
  parseFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance"
import { ProgressChart } from "@/src/shared/components/charts/progress-chart/progress-chart"
import type { AgentBudgetActionView } from "@/src/modules/intelligence/lib/agent/agent-actions"
import { cn } from "@/src/shared/lib/utils"

function progressFor(
  spent: number | null,
  limit: number | null
): number | null {
  if (spent === null || limit === null || limit <= 0) {
    return null
  }
  return Math.min(100, Math.max(0, (spent / limit) * 100))
}

export function AgentActionAmounts({
  action,
  display,
}: {
  action: AgentBudgetActionView
  display: FinanceMoneyDisplay
}) {
  const spent = parseFinanceMoney(action.spentAmount)
  const currentLimit = parseFinanceMoney(action.currentLimit)
  const proposedLimit = parseFinanceMoney(action.proposedLimit)
  const progress = progressFor(spent, proposedLimit)
  const isOver = spent !== null && currentLimit !== null && spent > currentLimit

  return (
    <>
      <div className="grid grid-cols-2 items-end gap-3">
        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground">Gastado</p>
          <p
            className={cn(
              "text-[13.5px] font-semibold whitespace-nowrap tabular-nums",
              isOver && "text-destructive"
            )}
          >
            <Money value={action.spentAmount} display={display} />
          </p>
        </div>
        <div className="min-w-0 text-right">
          <p className="text-[11px] text-muted-foreground">
            Tope actual → nuevo
          </p>
          <p className="text-[13.5px] font-semibold whitespace-nowrap tabular-nums">
            <Money value={action.currentLimit} display={display} />
            {" → "}
            <Money value={action.proposedLimit} display={display} amountOnly />
          </p>
        </div>
      </div>

      <ProgressChart
        items={[
          {
            label: "Gastado",
            value: progress ?? 0,
            color: isOver ? "var(--destructive)" : "var(--warning)",
          },
        ]}
        max={100}
        showRows={false}
        totalBarHeight={8}
        trackColor="var(--muted)"
        ariaLabel={
          progress === null
            ? "Sin datos de avance"
            : `Gastado ${Math.round(progress)}% del tope propuesto`
        }
      />
    </>
  )
}
