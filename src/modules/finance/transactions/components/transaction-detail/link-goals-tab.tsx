"use client"

import { GoalCard } from "@/src/modules/finance/savings-goals"
import type { LinkGoalTargets } from "@/src/modules/finance/transactions/components/transaction-detail/use-transaction-link-targets"

/** Pestaña de metas abiertas para vincular el movimiento. */
export function LinkGoalsTab({ targets }: { targets: LinkGoalTargets }) {
  if (targets.goals.length === 0) {
    return <p className="text-sm text-muted-foreground">Sin metas abiertas.</p>
  }

  return (
    <div className="flex flex-col gap-2">
      {targets.goals.map((goal) => (
        <GoalCard
          key={goal.id}
          goal={goal}
          display={targets.display}
          variant="compact"
          onPress={() =>
            targets.onSelect({ kind: "SAVINGS_CONTRIBUTION", goalId: goal.id })
          }
        />
      ))}
    </div>
  )
}
