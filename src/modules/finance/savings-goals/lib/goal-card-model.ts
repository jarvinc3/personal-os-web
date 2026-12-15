import type {
  PlanningProgressBadge,
  PlanningProgressTone,
} from "@/src/modules/finance/shared/components/planning-progress-card"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import {
  parseFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import { amountRatioPct } from "@/src/modules/finance/shared/lib/planning/planning-lists"
import type { FinanceSavingsGoal } from "@/src/modules/finance/shared/types/entities.types"

export type GoalCardModel = {
  title: string
  description?: string
  tone: PlanningProgressTone
  badge: PlanningProgressBadge
  progress: number | null
  currentAmount: string
  targetAmount: string
  remaining: number | null
  targetDateCaption?: string
}

export function goalCardModel(
  goal: FinanceSavingsGoal,
  display: FinanceMoneyDisplay
): GoalCardModel {
  const current = parseFinanceMoney(goal.currentAmount)
  const target = parseFinanceMoney(goal.targetAmount)
  const completed = goal.isCompleted

  return {
    title: goal.name,
    description: goal.description ?? undefined,
    tone: completed ? "success" : "info",
    badge: {
      label: completed ? "Completada" : "En curso",
      variant: completed ? "success" : "info",
    },
    progress: amountRatioPct(goal.currentAmount, goal.targetAmount),
    currentAmount: goal.currentAmount,
    targetAmount: goal.targetAmount,
    remaining: current !== null && target !== null ? target - current : null,
    targetDateCaption: goal.targetDate
      ? `Para ${formatCalendarDate(goal.targetDate, display.locale)}`
      : undefined,
  }
}
