import type { FinanceSavingsAllocationKind } from "@/src/modules/finance/shared/types/entities.types"

export const SAVINGS_GOAL_ALLOCATION_LABEL: Record<
  FinanceSavingsAllocationKind,
  string
> = {
  CONTRIBUTION: "Aporte",
  WITHDRAWAL: "Retiro",
  RETURN: "Rendimiento",
  LOSS: "Pérdida",
}

export function savingsGoalAllocationLabel(
  kind: FinanceSavingsAllocationKind
): string {
  return SAVINGS_GOAL_ALLOCATION_LABEL[kind]
}
