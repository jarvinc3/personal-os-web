"use client"

import { SparklesIcon, TargetIcon } from "lucide-react"

import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { SavingsGoalContributionState } from "@/src/modules/finance/savings-goals/hooks/use-savings-goal-contribution"
import { Button } from "@/src/shared/components/ui/button"

type ContributionQuickAmountsProps = {
  state: SavingsGoalContributionState
}

export function ContributionQuickAmounts({
  state,
}: ContributionQuickAmountsProps) {
  const { display, setValue } = state
  const suggestion = state.suggestion
  const remaining = state.remaining

  if (state.isWithdrawal) {
    return (
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            setValue("amount", state.currentAmount ?? "0", {
              shouldValidate: true,
            })
          }
        >
          <TargetIcon className="size-4 shrink-0" />
          {`Todo ${formatFinanceMoney(state.currentAmount ?? "0", display)}`}
        </Button>
      </div>
    )
  }

  if (remaining === null || remaining <= 0) {
    return null
  }

  return (
    <div className="flex flex-wrap gap-2">
      {suggestion ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            setValue("amount", String(Math.round(suggestion.monthlyAmount)), {
              shouldValidate: true,
            })
          }
        >
          <SparklesIcon className="size-4 shrink-0" />
          {`Sugerido ${formatFinanceMoney(suggestion.monthlyAmount, display)}`}
        </Button>
      ) : null}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() =>
          setValue("amount", String(Math.round(remaining)), {
            shouldValidate: true,
          })
        }
      >
        <TargetIcon className="size-4 shrink-0" />
        {`Lo que falta ${formatFinanceMoney(remaining, display)}`}
      </Button>
    </div>
  )
}
