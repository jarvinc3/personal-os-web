import type { FinanceAccountType } from "@/src/modules/finance/shared/constants/catalog"
import type {
  FinanceAccount,
  FinanceSavingsGoal,
  FinanceSavingsGoalMode,
} from "@/src/modules/finance/shared/types/entities.types"

export const DEDICATED_GOAL_ACCOUNT_TYPES = [
  "INVESTMENT",
  "SAVINGS",
] as const satisfies readonly FinanceAccountType[]

export function isDedicatedGoalAccountType(type: FinanceAccountType): boolean {
  return DEDICATED_GOAL_ACCOUNT_TYPES.some((allowed) => allowed === type)
}

/**
 * Cuentas que puede usar una meta segun su modo. Una cuenta con meta dedicada
 * queda fuera de EARMARK; una dedicada solo admite inversion o ahorros y no
 * puede compartir la cuenta con otra meta.
 */
export function eligibleGoalAccounts(input: {
  accounts: readonly FinanceAccount[]
  goals: readonly FinanceSavingsGoal[]
  mode: FinanceSavingsGoalMode
  currentGoalId?: string | null
}): FinanceAccount[] {
  const otherGoals = input.goals.filter(
    (goal) => goal.id !== input.currentGoalId
  )
  const dedicatedAccountIds = new Set(
    otherGoals
      .filter((goal) => goal.mode === "DEDICATED")
      .map((goal) => goal.accountId)
      .filter((accountId): accountId is string => Boolean(accountId))
  )
  const accountsWithGoals = new Set(
    otherGoals
      .map((goal) => goal.accountId)
      .filter((accountId): accountId is string => Boolean(accountId))
  )
  return input.accounts.filter((account) => {
    if (!account.isActive) {
      return false
    }
    if (dedicatedAccountIds.has(account.id)) {
      return false
    }
    if (input.mode === "DEDICATED") {
      return (
        isDedicatedGoalAccountType(account.type) &&
        !accountsWithGoals.has(account.id)
      )
    }
    return true
  })
}

/** El saldo de la cuenta manda en una meta dedicada; en EARMARK manda la meta. */
export function savingsGoalProgressAmount(
  goal: FinanceSavingsGoal,
  accountBalance?: string | null
): string {
  if (goal.mode === "DEDICATED" && typeof accountBalance === "string") {
    return accountBalance
  }
  return goal.currentAmount
}
