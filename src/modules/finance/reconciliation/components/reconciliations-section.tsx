"use client"

import { ScaleIcon } from "lucide-react"

import { ReconciliationHistoryList } from "@/src/modules/finance/reconciliation/components/reconciliation-history-list"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
import type { ReconciliationTarget } from "@/src/modules/finance/shared/hooks/transactions/use-reconciliations"
import {
  useDeleteReconciliation,
  useReconciliations,
  useRestoreReconciliation,
} from "@/src/modules/finance/shared/hooks/transactions/use-reconciliations"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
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
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type ReconciliationsSectionProps = {
  enabled: boolean
  target: ReconciliationTarget
  display: FinanceMoneyDisplay
}

export function ReconciliationsSection({
  enabled,
  target,
  display,
}: ReconciliationsSectionProps) {
  const query = useReconciliations(enabled, target)
  const deleteMutation = useDeleteReconciliation()
  const restoreMutation = useRestoreReconciliation()
  const items = infiniteListItems(query.data)

  async function onDelete(id: string): Promise<void> {
    try {
      await deleteMutation.mutateAsync(id)
      showUndoToast("Conciliación borrada", () =>
        restoreMutation.mutate(id, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return (
    <section className="flex flex-col gap-3 rounded-3xl bg-background">
      <h2 className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Conciliaciones
      </h2>
      {query.isError ? (
        <ErrorState
          message={financeErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : null}
      <AsyncRegion
        pending={query.isPending && !query.data}
        pendingFallback={
          <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        }
        empty={items.length === 0}
        emptyFallback={
          <Empty className="py-8">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ScaleIcon />
              </EmptyMedia>
              <EmptyTitle>Sin conciliaciones</EmptyTitle>
              <EmptyDescription>
                Cierra la cuenta contra el saldo del banco para ver el
                historial.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      >
        <ReconciliationHistoryList
          items={items}
          display={display}
          isDeleting={deleteMutation.isPending}
          onDelete={(id) => void onDelete(id)}
        />
        <InfiniteListSentinel
          hasNextPage={query.hasNextPage}
          isFetchingNextPage={query.isFetchingNextPage}
          onLoadMore={() => void query.fetchNextPage()}
        />
      </AsyncRegion>
    </section>
  )
}
