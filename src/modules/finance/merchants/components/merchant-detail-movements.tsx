"use client"

import { recordOptionsToRowActions } from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCategory,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  TransactionMovementRow,
  TransactionRowActionDialogs,
  useTransactionRowActions,
} from "@/src/modules/finance/transactions"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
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
import { StoreIcon } from "lucide-react"

type MerchantMovementsState = {
  isPending: boolean
  isError: boolean
  error: unknown
  isFetching: boolean
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onRetry: () => void
  onLoadMore: () => void
}

type MerchantDetailMovementsProps = {
  movements: readonly FinanceTransaction[]
  categories: readonly FinanceCategory[]
  display: FinanceMoneyDisplay
  movementsQuery: MerchantMovementsState
}

export function MerchantDetailMovements({
  movements,
  categories,
  display,
  movementsQuery,
}: MerchantDetailMovementsProps) {
  const rowActions = useTransactionRowActions()

  return (
    <SummarySection title="Movimientos" icon={StoreIcon}>
      {movementsQuery.isError ? (
        <ErrorState
          message={financeErrorMessage(movementsQuery.error)}
          onRetry={movementsQuery.onRetry}
          isRetrying={movementsQuery.isFetching}
        />
      ) : null}
      <AsyncRegion
        pending={movementsQuery.isPending}
        pendingFallback={
          <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        }
        empty={movements.length === 0}
        emptyFallback={
          <Empty className="py-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <StoreIcon />
              </EmptyMedia>
              <EmptyTitle>Sin movimientos</EmptyTitle>
              <EmptyDescription>
                Este comercio todavía no tiene movimientos.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      >
        {movements.map((transaction) => (
          <RowActionSurface
            key={transaction.id}
            actions={recordOptionsToRowActions(
              rowActions.optionsFor(transaction)
            )}
          >
            <TransactionMovementRow
              transaction={transaction}
              categories={categories}
              display={display}
              href={APP_ROUTES.app.financeTransaction(transaction.id)}
            />
          </RowActionSurface>
        ))}
      </AsyncRegion>
      <InfiniteListSentinel
        hasNextPage={movementsQuery.hasNextPage}
        isFetchingNextPage={movementsQuery.isFetchingNextPage}
        onLoadMore={movementsQuery.onLoadMore}
      />

      <TransactionRowActionDialogs
        dialog={rowActions.dialog}
        pending={rowActions.pending}
        display={display}
        permanentDialog={rowActions.permanentDialog}
        permanentName={rowActions.permanentName}
        onConfirm={rowActions.confirmDialog}
        onDismiss={rowActions.dismissDialog}
      />
    </SummarySection>
  )
}
