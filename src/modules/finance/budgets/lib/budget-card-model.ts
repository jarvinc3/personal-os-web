import type {
  PlanningProgressBadge,
  PlanningProgressTone,
} from "@/src/modules/finance/shared/components/planning-progress-card"
import { budgetPctUsed } from "@/src/modules/finance/shared/lib/planning/budget-payloads"
import { formatBudgetPeriodDate } from "@/src/modules/finance/shared/lib/planning/budgets-query"
import {
  parseFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import { BUDGET_ALERT_THRESHOLD_DEFAULT_PCT } from "@/src/modules/finance/budgets/lib/budget-thresholds"
import {
  FINANCE_BUDGET_PERIOD_LABEL,
  type FinanceBudget,
} from "@/src/modules/finance/shared/types/entities.types"

export type BudgetCardModel = {
  title: string
  emoji?: string
  accentColor?: string | null
  tone: PlanningProgressTone
  badge: PlanningProgressBadge
  progress: number | null
  currentAmount: string
  targetAmount: string
  remaining: number | null
  period: string
  periodRange: string
}

export function budgetCategoryLabel(budget: FinanceBudget): string {
  const list = budgetCategories(budget)
  if (list.length === 0) {
    return budget.name ?? "Categoría"
  }
  return list.map((category) => category.name).join(", ")
}

/** Categorías del presupuesto: el arreglo manda sobre la categoría única. */
function budgetCategories(budget: FinanceBudget): readonly { name: string }[] {
  if (budget.categories && budget.categories.length > 0) {
    return budget.categories
  }
  if (budget.category) {
    return [budget.category]
  }
  return []
}

function budgetTone(
  pct: number | null,
  threshold: number
): PlanningProgressTone {
  if (pct === null) {
    return "info"
  }
  if (pct >= 100) {
    return "danger"
  }
  if (pct >= threshold) {
    return "warning"
  }
  return "info"
}

function badgeFor(tone: PlanningProgressTone): PlanningProgressBadge {
  if (tone === "danger") {
    return { label: "Excedido", variant: "danger" }
  }
  if (tone === "warning") {
    return { label: "Alerta", variant: "warning" }
  }
  return { label: "En curso", variant: "info" }
}

export function budgetCardModel(
  budget: FinanceBudget,
  display: FinanceMoneyDisplay
): BudgetCardModel {
  const pct = budgetPctUsed(budget.amountSpent, budget.amountLimit)
  const threshold =
    budget.alertThresholdPct ?? BUDGET_ALERT_THRESHOLD_DEFAULT_PCT
  const tone = budgetTone(pct, threshold)
  const period =
    FINANCE_BUDGET_PERIOD_LABEL[budget.periodType] ?? budget.periodType
  const range = `${formatBudgetPeriodDate(budget.periodStart, display.locale)} – ${formatBudgetPeriodDate(budget.periodEnd, display.locale)}`
  const spent = parseFinanceMoney(budget.amountSpent)
  const limit = parseFinanceMoney(budget.amountLimit)
  const remaining = spent !== null && limit !== null ? limit - spent : null

  return {
    title: budgetCategoryLabel(budget),
    emoji: budget.category?.icon ?? undefined,
    accentColor: budget.category?.color,
    tone,
    badge: badgeFor(tone),
    progress: pct,
    currentAmount: budget.amountSpent,
    targetAmount: budget.amountLimit,
    remaining,
    period,
    periodRange: range,
  }
}
