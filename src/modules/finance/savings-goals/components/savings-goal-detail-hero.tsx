"use client"

import type { ReactNode } from "react"

import { FinanceProgressHero } from "@/src/modules/finance/shared/components/layout/progress-hero"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSavingsGoal } from "@/src/modules/finance/shared/types/entities.types"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/format/accent-gradient"
import { PiggyBankIcon } from "lucide-react"

function savingsGoalFootnote({
  money,
  remaining,
  surplus,
  targetDateCaption,
}: {
  money: FinanceMoneyDisplay
  remaining: number | null
  surplus: number | null
  targetDateCaption: string | undefined
}): ReactNode {
  if (surplus !== null) {
    return (
      <>
        Excedente <Money value={surplus} display={money} />
        {targetDateCaption}
      </>
    )
  }
  if (remaining !== null && remaining > 0) {
    return (
      <>
        Faltan <Money value={remaining} display={money} />
        {targetDateCaption}
      </>
    )
  }
  return undefined
}

type SavingsGoalDetailHeroProps = {
  goal: FinanceSavingsGoal
  money: FinanceMoneyDisplay
  progress: number
  remaining: number | null
  surplus: number | null
  targetDateCaption: string | undefined
}

export function SavingsGoalDetailHero({
  goal,
  money,
  progress,
  remaining,
  surplus,
  targetDateCaption,
}: SavingsGoalDetailHeroProps) {
  const isDedicated = goal.mode === "DEDICATED"
  const footnote = savingsGoalFootnote({
    money,
    remaining,
    surplus,
    targetDateCaption,
  })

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
      metricLabel={isDedicated ? "Saldo de la cuenta" : "Ahorrado"}
      metricValue={<Money value={goal.currentAmount} display={money} />}
      progress={progress}
      progressLabel={
        isDedicated
          ? "Saldo de la cuenta frente a la meta"
          : "Ahorrado de la meta"
      }
      startCaption={`${Math.round(progress)}% de la meta`}
      endCaption={
        <>
          Meta <Money value={goal.targetAmount} display={money} />
        </>
      }
      footnote={footnote}
    />
  )
}
