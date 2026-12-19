"use client"

import { SearchIcon } from "lucide-react"

import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCategory,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { TransactionMovementRow } from "@/src/modules/finance/transactions"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { InfiniteListErrorFooter } from "@/src/shared/components/feedback/infinite-list-error-footer"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

type ImportReviewOriginalResultsState = {
  isPending: boolean
  isError: boolean
  isFetching: boolean
  isFetchingNextPage: boolean
  hasNextPage: boolean
  error: unknown
}

type ImportReviewOriginalResultsProps = {
  transactions: readonly FinanceTransaction[]
  categories: readonly FinanceCategory[]
  display: FinanceMoneyDisplay
  state: ImportReviewOriginalResultsState
  onRetry: () => void
  onLoadMore: () => void
  onSelect: (transaction: FinanceTransaction) => void
}

export function ImportReviewOriginalResults({
  transactions,
  categories,
  display,
  state,
  onRetry,
  onLoadMore,
  onSelect,
}: ImportReviewOriginalResultsProps) {
  if (state.isError && transactions.length === 0) {
    return (
      <ErrorState
        message={financeErrorMessage(state.error)}
        onRetry={onRetry}
        isRetrying={state.isFetching}
      />
    )
  }
  if (state.isPending) {
    return (
      <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-12 w-full rounded-xl" />
        ))}
      </div>
    )
  }
  if (transactions.length === 0) {
    return (
      <Empty className="py-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <SearchIcon />
          </EmptyMedia>
          <EmptyTitle>Sin movimientos</EmptyTitle>
          <EmptyDescription>
            No hay gastos confirmados que coincidan con este reverso.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }
  return (
    <>
      <div className="flex flex-col gap-2">
        {transactions.map((transaction) => (
          <TransactionMovementRow
            key={transaction.id}
            transaction={transaction}
            categories={categories}
            display={display}
            variant="compact"
            onPress={() => onSelect(transaction)}
          />
        ))}
      </div>
      {state.isError ? (
        <InfiniteListErrorFooter
          title="No se pudieron cargar más movimientos"
          isRetrying={state.isFetchingNextPage}
          onRetry={onRetry}
        />
      ) : (
        <InfiniteListSentinel
          hasNextPage={state.hasNextPage}
          isFetchingNextPage={state.isFetchingNextPage}
          onLoadMore={onLoadMore}
        />
      )}
    </>
  )
}
