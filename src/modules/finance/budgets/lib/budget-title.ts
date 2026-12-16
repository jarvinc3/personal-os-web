import type { FinanceBudget } from "@/src/modules/finance/shared/types/entities.types"

/** Título legible de un presupuesto: sus categorías o su nombre. */
export function budgetDisplayTitle(budget: FinanceBudget): string {
  if (budget.categories && budget.categories.length > 0) {
    return budget.categories.map((entry) => entry.name).join(", ")
  }
  if (budget.category) {
    return budget.category.name
  }
  return budget.name ?? "Sin categoría"
}
