"use client"

import type { ReactNode } from "react"

import { goalCardModel } from "@/src/modules/finance/savings-goals/lib/goal-card-model"
import { Money } from "@/src/modules/finance/shared/components/money"
import { PlanningCaption } from "@/src/modules/finance/shared/components/planning-progress/planning-caption"
import { PlanningProgressCard } from "@/src/modules/finance/shared/components/planning-progress-card"
import type { PlanningProgressVariant } from "@/src/modules/finance/shared/components/planning-progress-card"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSavingsGoal } from "@/src/modules/finance/shared/types/entities.types"
import { PiggyBankIcon } from "lucide-react"

function goalRemainingCaption(
  remaining: number | null,
  money: FinanceMoneyDisplay
): ReactNode {
  if (remaining === null) {
    return undefined
  }
  if (remaining <= 0) {
    return "Meta alcanzada"
  }
  return (
    <>
      Faltan <Money value={remaining} display={money} />
    </>
  )
}

type GoalCardProps = {
  goal: FinanceSavingsGoal
  display: FinanceMoneyDisplay
  variant?: PlanningProgressVariant
  href?: string
  onPress?: () => void
  selected?: boolean
  disabled?: boolean
}

export function GoalCard({
  goal,
  display,
  variant,
  href,
  onPress,
  selected = false,
  disabled = false,
}: GoalCardProps) {
  const model = goalCardModel(goal, display)
  const money = { ...display, currency: goal.currency }
  const caption = (
    <PlanningCaption
      parts={[
        goalRemainingCaption(model.remaining, money),
        model.targetDateCaption,
      ]}
    />
  )

  return (
    <PlanningProgressCard
      title={model.title}
      description={model.description}
      icon={PiggyBankIcon}
      tone={model.tone}
      badge={model.badge}
      progress={model.progress}
      currentHint={goal.mode === "DEDICATED" ? "Saldo" : "Ahorrado"}
      currentLabel={<Money value={model.currentAmount} display={money} />}
      targetHint="Meta"
      targetLabel={<Money value={model.targetAmount} display={money} />}
      caption={caption}
      href={href}
      onPress={onPress}
      selected={selected}
      disabled={disabled}
      variant={variant}
    />
  )
}
