"use client"

import { SparklesIcon, TargetIcon } from "lucide-react"

import { Money } from "@/src/modules/finance/shared/components/money"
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
          Todo <Money value={state.currentAmount ?? "0"} display={display} />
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
          Sugerido <Money value={suggestion.monthlyAmount} display={display} />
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
        Lo que falta <Money value={remaining} display={display} />
      </Button>
    </div>
  )
}
