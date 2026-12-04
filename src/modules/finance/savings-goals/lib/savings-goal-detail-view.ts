import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import {
  formatFinanceMoney,
  parseFinanceMoney,
} from "@/src/modules/finance/shared/lib/money"
import { amountRatioPct } from "@/src/modules/finance/shared/lib/planning-lists"
import type { FinanceSavingsGoal } from "@/src/modules/finance/shared/types/entities"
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
  footnote: string | undefined
  title: string
  backHref: string
}

function goalFootnote({
  surplus,
  remaining,
  targetDate,
  money,
  locale,
}: {
  surplus: number | null
  remaining: number | null
  targetDate: string | null
  money: FinanceMoneyDisplay
  locale: string
}): string | undefined {
  const targetDateCaption = targetDate
    ? ` · meta al ${formatCalendarDate(targetDate, locale)}`
    : ""
  if (surplus !== null) {
    return `Excedente ${formatFinanceMoney(surplus, money)}${targetDateCaption}`
  }
  if (remaining !== null && remaining > 0) {
    return `Faltan ${formatFinanceMoney(remaining, money)}${targetDateCaption}`
  }
  return undefined
}

/** Derived values of the savings goal detail: money, progress and footnote. */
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
      footnote: undefined,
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
    footnote: goalFootnote({
      surplus,
      remaining,
      targetDate: goal.targetDate,
      money,
      locale: display.locale,
    }),
    title: goal.name,
    backHref: APP_ROUTES.app.financePlanning,
  }
}
