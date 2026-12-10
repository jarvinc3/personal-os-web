import { boundsForPeriod } from "@/src/modules/finance/shared/lib/planning/budget-payloads"
import { BUDGET_ALERT_THRESHOLD_DEFAULT_PCT } from "@/src/modules/finance/budgets/lib/budget-thresholds"
import type { FinanceBudget } from "@/src/modules/finance/shared/types/entities.types"
import type { BudgetFormValues } from "@/src/modules/finance/budgets/lib/budget-form"

export function budgetCategoryIds(budget: FinanceBudget | null): string[] {
  if (!budget) {
    return []
  }
  if (budget.categories && budget.categories.length > 0) {
    return budget.categories.map((category) => category.id)
  }
  return budget.categoryId ? [budget.categoryId] : []
}

export function toBudgetFormValues({
  budget,
  monthStartDay,
}: {
  budget: FinanceBudget | null
  monthStartDay: number
}): BudgetFormValues {
  const month = boundsForPeriod("MONTHLY", { monthStartDay })
  return {
    categoryIds: budgetCategoryIds(budget),
    periodType: budget?.periodType ?? "MONTHLY",
    periodStart: budget?.periodStart?.slice(0, 10) ?? month.periodStart,
    periodEnd: budget?.periodEnd?.slice(0, 10) ?? month.periodEnd,
    amountLimit: budget?.amountLimit ?? "",
    alertThresholdPct:
      budget?.alertThresholdPct !== undefined
        ? String(budget.alertThresholdPct)
        : String(BUDGET_ALERT_THRESHOLD_DEFAULT_PCT),
    includeChildren: budget?.includeChildren ?? true,
    rollover: budget?.rollover ?? "NONE",
    recurring: budget?.recurring ?? false,
  }
}
