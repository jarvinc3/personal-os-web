"use client"

import type { LucideIcon } from "lucide-react"

import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceSavingsGoalContribution,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  SavingsGoalAllocationRow,
  type SavingsGoalAllocationMenu,
} from "@/src/modules/finance/savings-goals/components/savings-goal-allocation-row"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

export type SavingsGoalAllocationListState = {
  items: readonly FinanceSavingsGoalContribution[]
  isPending: boolean
  isError: boolean
  error: unknown
  isFetching: boolean
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onRetry: () => void
  onLoadMore: () => void
}

type SavingsGoalAllocationHistoryProps = {
  allocations: SavingsGoalAllocationListState
  money: FinanceMoneyDisplay
  locale: string
  accounts: readonly FinanceAccount[]
  empty: {
    icon: LucideIcon
    title: string
    description: string
  }
  menu?: SavingsGoalAllocationMenu
}

export function SavingsGoalAllocationHistory({
  allocations,
  money,
  locale,
  accounts,
  empty,
  menu,
}: SavingsGoalAllocationHistoryProps) {
  const EmptyIcon = empty.icon
  return (
    <>
      {allocations.isError ? (
        <ErrorState
          message={financeLoadErrorMessage(allocations.error)}
          onRetry={allocations.onRetry}
          isRetrying={allocations.isFetching}
        />
      ) : null}

      <AsyncRegion
        pending={allocations.isPending}
        pendingFallback={
          <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        }
        empty={!allocations.isError && allocations.items.length === 0}
        emptyFallback={
          <Empty className="py-10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <EmptyIcon />
              </EmptyMedia>
              <EmptyTitle>{empty.title}</EmptyTitle>
              <EmptyDescription>{empty.description}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      >
        {allocations.items.length > 0 ? (
          <div className="rounded-2xl border border-border bg-card">
            {allocations.items.map((allocation) => (
              <SavingsGoalAllocationRow
                key={allocation.id}
                allocation={allocation}
                accounts={accounts}
                locale={locale}
                money={money}
                menu={menu}
              />
            ))}
          </div>
        ) : null}
        <InfiniteListSentinel
          hasNextPage={allocations.hasNextPage}
          isFetchingNextPage={allocations.isFetchingNextPage}
          onLoadMore={allocations.onLoadMore}
        />
      </AsyncRegion>
    </>
  )
}
