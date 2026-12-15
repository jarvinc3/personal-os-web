"use client"

import type { ReactNode } from "react"

import { budgetCardModel } from "@/src/modules/finance/budgets/lib/budget-card-model"
import { Money } from "@/src/modules/finance/shared/components/money"
import { PlanningCaption } from "@/src/modules/finance/shared/components/planning-progress/planning-caption"
import { PlanningProgressCard } from "@/src/modules/finance/shared/components/planning-progress-card"
import type { PlanningProgressVariant } from "@/src/modules/finance/shared/components/planning-progress-card"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceBudget } from "@/src/modules/finance/shared/types/entities.types"
import { ChartPieIcon } from "lucide-react"

function budgetRemainingCaption(
  remaining: number | null,
  display: FinanceMoneyDisplay
): ReactNode {
  if (remaining === null) {
    return undefined
  }
  if (remaining < 0) {
    return (
      <>
        Excedido <Money value={Math.abs(remaining)} display={display} />
      </>
    )
  }
  return (
    <>
      Quedan <Money value={remaining} display={display} />
    </>
  )
}

type BudgetCardProps = {
  budget: FinanceBudget
  display: FinanceMoneyDisplay
  variant?: PlanningProgressVariant
  href?: string
  onPress?: () => void
  selected?: boolean
  disabled?: boolean
}

export function BudgetCard({
  budget,
  display,
  variant,
  href,
  onPress,
  selected = false,
  disabled = false,
}: BudgetCardProps) {
  const model = budgetCardModel(budget, display)
  const caption = (
    <PlanningCaption
      parts={[
        budgetRemainingCaption(model.remaining, display),
        model.period,
        model.periodRange,
      ]}
    />
  )

  return (
    <PlanningProgressCard
      title={model.title}
      leading={
        model.emoji ? (
          <span className="text-lg leading-none">{model.emoji}</span>
        ) : undefined
      }
      icon={model.emoji ? undefined : ChartPieIcon}
      tone={model.tone}
      accentColor={model.accentColor}
      badge={model.badge}
      progress={model.progress}
      currentHint="Gastado"
      currentLabel={<Money value={model.currentAmount} display={display} />}
      targetHint="Tope"
      targetLabel={<Money value={model.targetAmount} display={display} />}
      caption={caption}
      href={href}
      onPress={onPress}
      selected={selected}
      disabled={disabled}
      variant={variant}
    />
  )
}
