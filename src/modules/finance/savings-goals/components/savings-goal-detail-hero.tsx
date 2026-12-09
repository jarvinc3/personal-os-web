"use client"

import { FinanceProgressHero } from "@/src/modules/finance/shared/components/layout/progress-hero"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSavingsGoal } from "@/src/modules/finance/shared/types/entities.types"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/format/accent-gradient"
import { PiggyBankIcon } from "lucide-react"

type SavingsGoalDetailHeroProps = {
  goal: FinanceSavingsGoal
  money: FinanceMoneyDisplay
  progress: number
  footnote: string | undefined
}

export function SavingsGoalDetailHero({
  goal,
  money,
  progress,
  footnote,
}: SavingsGoalDetailHeroProps) {
  return (
    <FinanceProgressHero
      accent={ACCENT_FALLBACK_COLOR}
      media={
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/20">
          <PiggyBankIcon className="size-6" />
        </span>
      }
      title={goal.name}
      badge={{
        label: goal.isCompleted ? "Completada" : "En curso",
        variant: goal.isCompleted ? "success" : "info",
      }}
      subtitle={goal.description ?? undefined}
      metricLabel="Ahorrado"
      metricValue={formatFinanceMoney(goal.currentAmount, money)}
      progress={progress}
      progressLabel="Ahorrado de la meta"
      startCaption={`${Math.round(progress)}% de la meta`}
      endCaption={`Meta ${formatFinanceMoney(goal.targetAmount, money)}`}
      footnote={footnote}
    />
  )
}
