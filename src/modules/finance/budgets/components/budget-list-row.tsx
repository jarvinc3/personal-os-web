"use client"

import { BudgetCard } from "@/src/modules/finance/budgets/components/budget-card"
import { buildBudgetDetailOptions } from "@/src/modules/finance/budgets/components/budget-detail-options"
import {
  recordOptionsToRowActions,
  recordOptionsToSwipeActions,
} from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceBudget } from "@/src/modules/finance/shared/types/entities.types"
import { RowContextMenu } from "@/src/shared/components/lists/row-context-menu"
import { SwipeActionRow } from "@/src/shared/components/lists/swipe-action-row"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

type BudgetListRowProps = {
  budget: FinanceBudget
  display: FinanceMoneyDisplay
  busy: boolean
  onEdit: () => void
  onDelete: () => void
}

export function BudgetListRow({
  budget,
  display,
  busy,
  onEdit,
  onDelete,
}: BudgetListRowProps) {
  const options = buildBudgetDetailOptions({
    busy,
    actions: { onEdit, onDelete },
  })
  const swipeActions = recordOptionsToSwipeActions(options)
  const card = (
    <BudgetCard
      budget={budget}
      display={display}
      href={APP_ROUTES.app.financeBudget(budget.id)}
    />
  )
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
