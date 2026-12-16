"use client"

import { ChartPieIcon } from "lucide-react"

import type { BudgetDetailState } from "@/src/modules/finance/budgets/hooks/use-budget-detail"
import { recordOptionsToRowActions } from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import {
  TransactionMovementRow,
  TransactionRowActionDialogs,
  useTransactionRowActions,
} from "@/src/modules/finance/transactions"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

type BudgetDetailMovementsProps = {
  state: BudgetDetailState
}

export function BudgetDetailMovements({ state }: BudgetDetailMovementsProps) {
  const { movementsQuery, movements, categories, display } = state
  const rowActions = useTransactionRowActions()

  return (
    <div className="mx-4 flex flex-col gap-3">
      {movementsQuery.isError ? (
        <ErrorState
          message={financeLoadErrorMessage(movementsQuery.error)}
          onRetry={() => void movementsQuery.refetch()}
          isRetrying={movementsQuery.isFetching}
        />
      ) : null}

      <SummarySection title="Movimientos del periodo" icon={ChartPieIcon}>
        <AsyncRegion
          pending={movementsQuery.isPending}
          pendingFallback={
            <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          }
          empty={!movementsQuery.isError && movements.length === 0}
          emptyFallback={
            <Empty className="py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ChartPieIcon />
                </EmptyMedia>
                <EmptyTitle>Sin gastos en este periodo</EmptyTitle>
                <EmptyDescription>
                  Un gasto aparece aquí cuando tiene esta categoría y cae dentro
                  de las fechas del presupuesto.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          }
        >
          {movements.map((movement) => (
            <RowActionSurface
              key={movement.id}
              actions={recordOptionsToRowActions(
                rowActions.optionsFor(movement)
              )}
            >
              <TransactionMovementRow
                transaction={movement}
                categories={categories}
                display={display}
                href={APP_ROUTES.app.financeTransaction(movement.id)}
              />
            </RowActionSurface>
          ))}
        </AsyncRegion>

        <InfiniteListSentinel
          hasNextPage={movementsQuery.hasNextPage}
          isFetchingNextPage={movementsQuery.isFetchingNextPage}
          onLoadMore={() => void movementsQuery.fetchNextPage()}
        />
      </SummarySection>

      <TransactionRowActionDialogs
        dialog={rowActions.dialog}
        pending={rowActions.pending}
        display={display}
        permanentDialog={rowActions.permanentDialog}
        permanentName={rowActions.permanentName}
        onConfirm={rowActions.confirmDialog}
        onDismiss={rowActions.dismissDialog}
      />
    </div>
  )
}
