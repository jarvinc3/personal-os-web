"use client"

import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSubscriptionGroupBy } from "@/src/modules/finance/shared/types/entities.types"
import { SubscriptionsListEmpty } from "@/src/modules/finance/subscriptions/components/list/subscriptions-list-empty"
import { SubscriptionsListGroups } from "@/src/modules/finance/subscriptions/components/list/subscriptions-list-groups"
import { SubscriptionsListHeader } from "@/src/modules/finance/subscriptions/components/list/subscriptions-list-header"
import { useSubscriptionsList } from "@/src/modules/finance/subscriptions/components/list/use-subscriptions-list"
import {
  clearSubscriptionFilter,
  type SubscriptionFilters,
} from "@/src/modules/finance/subscriptions/lib/subscription-filters"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

type SubscriptionsListProps = {
  isEnabled: boolean
  filters: SubscriptionFilters
  onChange: (next: SubscriptionFilters) => void
  display: FinanceMoneyDisplay
  today: Date
  /** Warning window in days, from the global setting. */
  windowDays: number
  groupBy: FinanceSubscriptionGroupBy
  onOpenFilters: () => void
}

/**
 * Managed subscriptions with the filters that are on. Owns its page of the
 * list: the header with the search and filter controls, the chips of the
 * active filters and the cards with their load, empty and error states.
 */
export function SubscriptionsList({
  isEnabled,
  filters,
  onChange,
  display,
  today,
  windowDays,
  groupBy,
  onOpenFilters,
}: SubscriptionsListProps) {
  const list = useSubscriptionsList({ isEnabled, filters, groupBy })

  return (
    <section className="flex flex-col gap-3">
      <SubscriptionsListHeader
        count={list.items.length}
        activeFilterCount={list.activeFilterCount}
        chips={list.chips}
        onOpenFilters={onOpenFilters}
        onClearFilter={(chip) =>
          onChange(clearSubscriptionFilter(filters, chip))
        }
      />

      {list.listQuery.isError ? (
        <ErrorState
          message={financeErrorMessage(list.listQuery.error)}
          onRetry={() => void list.listQuery.refetch()}
          isRetrying={list.listQuery.isFetching}
        />
      ) : null}

      <AsyncRegion
        pending={list.listQuery.isPending && !list.listQuery.data}
        pendingFallback={
          <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        }
        empty={list.items.length === 0}
        emptyFallback={
          <SubscriptionsListEmpty hasFilters={list.activeFilterCount > 0} />
        }
      >
        <SubscriptionsListGroups
          groups={list.groups}
          groupBy={groupBy}
          display={display}
          accounts={list.accounts}
          cards={list.cards}
          today={today}
          windowDays={windowDays}
          isMultiColumn={list.items.length > 1}
        />
      </AsyncRegion>

      <InfiniteListSentinel
        hasNextPage={list.listQuery.hasNextPage}
        isFetchingNextPage={list.listQuery.isFetchingNextPage}
        onLoadMore={() => void list.listQuery.fetchNextPage()}
      />
    </section>
  )
}
