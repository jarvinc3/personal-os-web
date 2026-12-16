"use client"

import { GoalCard } from "@/src/modules/finance/savings-goals"
import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import {
  recordOptionsToRowActions,
  recordOptionsToSwipeActions,
} from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSavingsGoal } from "@/src/modules/finance/shared/types/entities.types"
import { Button } from "@/src/shared/components/ui/button"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { RowContextMenu } from "@/src/shared/components/lists/row-context-menu"
import { SwipeActionRow } from "@/src/shared/components/lists/swipe-action-row"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { PiggyBankIcon, PlusIcon } from "lucide-react"

type PlanningSavingsTabProps = {
  goals: FinanceSavingsGoal[]
  pending: boolean
  display: FinanceMoneyDisplay
  onCreate: () => void
  goalOptions: (goal: FinanceSavingsGoal) => readonly RecordOption[]
}

function SavingsGoalRow({
  goal,
  display,
  options,
}: {
  goal: FinanceSavingsGoal
  display: FinanceMoneyDisplay
  options: readonly RecordOption[]
}) {
  const card = (
    <GoalCard
      goal={goal}
      display={display}
      href={APP_ROUTES.app.financeSavingsGoal(goal.id)}
    />
  )
  const swipeActions = recordOptionsToSwipeActions(options)
  const row = swipeActions ? (
    <SwipeActionRow actions={swipeActions}>{card}</SwipeActionRow>
  ) : (
    card
  )

  return (
    <RowContextMenu actions={recordOptionsToRowActions(options)}>
      {row}
    </RowContextMenu>
  )
}

export function PlanningSavingsTab({
  goals,
  pending,
  display,
  onCreate,
  goalOptions,
}: PlanningSavingsTabProps) {
  return (
    <AsyncRegion
      pending={pending}
      pendingFallback={
        <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      }
      empty={goals.length === 0}
      emptyFallback={
        <Empty className="py-8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PiggyBankIcon />
            </EmptyMedia>
            <EmptyTitle>Aún no hay metas</EmptyTitle>
            <EmptyDescription>
              Define un objetivo y ve cuánto llevas ahorrado.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={onCreate}>
              <PlusIcon className="size-4 shrink-0" />
              Crear meta
            </Button>
          </EmptyContent>
        </Empty>
      }
    >
      {goals.map((goal) => (
        <SavingsGoalRow
          key={goal.id}
          goal={goal}
          display={display}
          options={goalOptions(goal)}
        />
      ))}
    </AsyncRegion>
  )
}
