import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import { amountRatioPct } from "@/src/modules/finance/shared/lib/planning/planning-lists"
import type { FinanceSavingsGoal } from "@/src/modules/finance/shared/types/entities.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

type SavingsGoalDetailViewInput = {
  goal: FinanceSavingsGoal | null
  display: FinanceMoneyDisplay
}

export type SavingsGoalDetailView = {
  money: FinanceMoneyDisplay
  progress: number
  remaining: number | null
  surplus: number | null
  targetDateCaption: string | undefined
  title: string
  backHref: string
}

export function buildSavingsGoalDetailView({
  goal,
  display,
}: SavingsGoalDetailViewInput): SavingsGoalDetailView {
  if (!goal) {
    return {
      money: display,
      progress: 0,
      remaining: null,
      surplus: null,
      targetDateCaption: undefined,
      title: "Meta",
      backHref: APP_ROUTES.app.financePlanning,
    }
  }

  const money = { ...display, currency: goal.currency }
  const remaining =
    (parseFinanceMoney(goal.targetAmount) ?? 0) -
    (parseFinanceMoney(goal.currentAmount) ?? 0)
  const surplus = remaining < 0 ? -remaining : null

  return {
    money,
    progress: Math.max(
      0,
      amountRatioPct(goal.currentAmount, goal.targetAmount) ?? 0
    ),
    remaining,
    surplus,
    targetDateCaption: goal.targetDate
      ? ` · meta al ${formatCalendarDate(goal.targetDate, display.locale)}`
      : undefined,
    title: goal.name,
    backHref: APP_ROUTES.app.financePlanning,
  }
}
