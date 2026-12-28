import { sliceDateInput } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { PayloadResult } from "@/src/modules/finance/shared/lib/planning/planning-fields"
import {
  buildSavingsGoalContributionBody,
  type CreateSavingsGoalContributionBody,
} from "@/src/modules/finance/shared/lib/planning/planning-payloads"
import type {
  FinanceSavingsGoal,
  FinanceTransferResult,
} from "@/src/modules/finance/shared/types/entities.types"

type TransferGoalSuggestionSource = Pick<
  FinanceTransferResult,
  "suggestGoalId" | "suggestGoalIds"
>

export type TransferGoalSuggestion =
  | { kind: "none" }
  | { kind: "single"; goalId: string }
  | { kind: "multiple"; goalIds: readonly string[] }

export const TRANSFER_GOAL_MULTIPLE_PROMPT =
  "¿Contar este movimiento como aporte a una meta?"
export const TRANSFER_GOAL_CHOICE_ACTION = "Elegir meta"
export const TRANSFER_GOAL_CONTRIBUTION_ACTION = "Contar como aporte"

export function transferGoalSuggestion(
  result: TransferGoalSuggestionSource
): TransferGoalSuggestion {
  const goalIds = result.suggestGoalIds ?? []
  if (goalIds.length > 1) {
    return { kind: "multiple", goalIds }
  }
  const goalId = result.suggestGoalId ?? goalIds[0]
  if (goalId) {
    return { kind: "single", goalId }
  }
  return { kind: "none" }
}

export function transferGoalSinglePrompt(goalName?: string | null): string {
  const name = goalName?.trim()
  if (!name) {
    return "¿Contar este movimiento como aporte a la meta?"
  }
  return `¿Contar este movimiento como aporte a “${name}”?`
}

export function suggestedGoalsInOrder(
  goals: readonly FinanceSavingsGoal[],
  goalIds: readonly string[]
): FinanceSavingsGoal[] {
  const goalsById = new Map(goals.map((goal) => [goal.id, goal]))
  return goalIds.flatMap((goalId) => {
    const goal = goalsById.get(goalId)
    return goal ? [goal] : []
  })
}

export function transferGoalContributionBody(input: {
  transferGroupId: string
  payment: { amount: string; transactionDate: string }
}): PayloadResult<CreateSavingsGoalContributionBody> {
  return buildSavingsGoalContributionBody({
    amount: input.payment.amount,
    kind: "CONTRIBUTION",
    date: sliceDateInput(input.payment.transactionDate),
    fromTransferGroupId: input.transferGroupId,
  })
}
