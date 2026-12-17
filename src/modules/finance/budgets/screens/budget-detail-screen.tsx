"use client"

import { ChartPieIcon } from "lucide-react"

import { BudgetDeleteDialog } from "@/src/modules/finance/budgets/components/budget-delete-dialog"
import {
  buildBudgetDetailOptions,
  buildBudgetDetailScreenActions,
} from "@/src/modules/finance/budgets/components/budget-detail-options"
import { BudgetDetailHero } from "@/src/modules/finance/budgets/components/budget-detail-hero"
import { BudgetDetailMovements } from "@/src/modules/finance/budgets/components/budget-detail-movements"
import { BudgetSheet } from "@/src/modules/finance/budgets/components/budget-sheet"
import { useBudgetDetailScreen } from "@/src/modules/finance/budgets/hooks/use-budget-detail"
import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

type FinanceBudgetDetailProps = {
  budgetId: string
}

export function BudgetDetailScreen({ budgetId }: FinanceBudgetDetailProps) {
  return (
    <FinanceGate>
      <BudgetDetailScreenBody budgetId={budgetId} />
    </FinanceGate>
  )
}

function BudgetDetailScreenBody({ budgetId }: FinanceBudgetDetailProps) {
  const state = useBudgetDetailScreen(budgetId)
  const { budgetQuery, budget } = state

  if (budgetQuery.isPending && !budget) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (!budget) {
    return (
      <MissingRecord
        icon={ChartPieIcon}
        title="No encontramos este presupuesto"
        description="Puede que se haya borrado o que su periodo ya haya terminado."
        backHref={APP_ROUTES.app.financePlanning}
        backLabel="Volver a Planificación"
      />
    )
  }

  return (
    <>
      {budgetQuery.error ? (
        <div className="mb-3">
          <ErrorState
            message={financeLoadErrorMessage(budgetQuery.error)}
            onRetry={() => void budgetQuery.refetch()}
            isRetrying={budgetQuery.isFetching}
          />
        </div>
      ) : null}

      <BudgetDetailHero state={state} />
      <BudgetDetailMovements state={state} />

      <RecordOptionsSheet
        open={state.optionsOpen}
        onOpenChange={state.setOptionsOpen}
        description={state.budgetTitleText}
        options={buildBudgetDetailOptions({
          busy: state.busy,
          actions: buildBudgetDetailScreenActions({
            openBudgetSheet: () => state.setOpenBudgetSheet(true),
            requestDelete: () => state.requestDelete(),
          }),
        })}
      />

      <BudgetDeleteDialog {...state.deleteDialog} />

      <BudgetSheet
        open={state.openBudgetSheet}
        onOpenChange={state.setOpenBudgetSheet}
        budget={budget}
        categories={state.categories}
        pending={budgetQuery.isFetching}
      />
    </>
  )
}
