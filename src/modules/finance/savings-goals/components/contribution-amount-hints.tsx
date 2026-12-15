"use client"

import { CircleAlertIcon } from "lucide-react"

import { Money } from "@/src/modules/finance/shared/components/money"
import type { SavingsGoalContributionState } from "@/src/modules/finance/savings-goals/hooks/use-savings-goal-contribution"

type ContributionAmountHintsProps = {
  state: SavingsGoalContributionState
}

export function ContributionAmountHints({
  state,
}: ContributionAmountHintsProps) {
  const { display, currentAmount } = state

  return (
    <>
      {state.originFreeBalance !== null ? (
        <p className="text-xs text-muted-foreground">
          {`Saldo libre en ${state.originAccountName}: `}
          <Money value={state.originFreeBalance} display={display} />
        </p>
      ) : null}
      {state.exceedsFreeBalance ? (
        <p className="flex items-start gap-1.5 text-xs text-destructive">
          <CircleAlertIcon className="mt-px size-3.5 shrink-0" />
          El monto supera el saldo libre de esa cuenta. Baja el monto o elige
          otra cuenta de origen.
        </p>
      ) : null}
      {state.withdrawalExceeds ? (
        <p className="flex items-start gap-1.5 text-xs text-destructive">
          <CircleAlertIcon className="mt-px size-3.5 shrink-0" />
          Solo puedes retirar hasta{" "}
          <Money value={currentAmount ?? "0"} display={display} />.
        </p>
      ) : null}
      {state.surplusAfterContribution !== null ? (
        <p className="flex items-start gap-1.5 text-xs text-amber-600 dark:text-amber-500">
          <CircleAlertIcon className="mt-px size-3.5 shrink-0" />
          Este aporte deja{" "}
          <Money value={state.surplusAfterContribution} display={display} /> por
          encima de la meta.
        </p>
      ) : null}
    </>
  )
}
