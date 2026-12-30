"use client"

import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { RecycleBinEmpty } from "@/src/modules/finance/recycle-bin/components/recycle-bin-empty"
import { RecycleBinTabs } from "@/src/modules/finance/recycle-bin/components/recycle-bin-tabs"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import {
  useRecycleBin,
  useRecycleBinRestore,
  type RecycleBinRestoreInput,
} from "@/src/modules/finance/shared/hooks/accounts/use-recycle-bin"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { resolveInfiniteListErrorState } from "@/src/shared/lib/feedback/infinite-list-error"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

export function RecycleBinView() {
  const formatLocale = useFormatLocale()
  const { isEnabled } = useFinanceEnabled()
  const recycleBinQuery = useRecycleBin(isEnabled)
  const restore = useRecycleBinRestore()

  const archived = recycleBinQuery.data?.pages[0]?.archived ?? []
  const deleted = infiniteListItems(recycleBinQuery.data)
  const errorState = resolveInfiniteListErrorState({
    hasError: recycleBinQuery.isError,
    itemCount: archived.length + deleted.length,
  })

  if (errorState === "full") {
    return (
      <ErrorState
        message={financeErrorMessage(recycleBinQuery.error)}
        onRetry={() => void recycleBinQuery.refetch()}
        isRetrying={recycleBinQuery.isFetching}
      />
    )
  }

  function onRestore(input: RecycleBinRestoreInput) {
    restore.mutate(input, {
      onSuccess: () => appToast.success({ text1: "Registro restaurado" }),
      onError: (error) => appToast.error({ text1: financeErrorMessage(error) }),
    })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <AsyncRegion
        pending={recycleBinQuery.isPending}
        pendingFallback={
          <div className="flex flex-col gap-2">
            <Skeleton
              className="h-16 border border-border bg-muted/40"
              aria-hidden
            />
            <Skeleton
              className="h-16 border border-border bg-muted/40"
              aria-hidden
            />
            <Skeleton
              className="h-16 border border-border bg-muted/40"
              aria-hidden
            />
          </div>
        }
        empty={archived.length === 0 && deleted.length === 0}
        emptyFallback={
          <RecycleBinEmpty
            title="No hay nada archivado ni eliminado"
            description="Lo que archives o elimines aparecerá aquí para restaurarlo."
          />
        }
      >
        <RecycleBinTabs
          archived={archived}
          deleted={deleted}
          locale={formatLocale}
          restore={{ disabled: restore.isPending, onRestore }}
          pagination={{
            hasNextPage: recycleBinQuery.hasNextPage,
            isFetchingNextPage: recycleBinQuery.isFetchingNextPage,
            errorState,
            onLoadMore: () => void recycleBinQuery.fetchNextPage(),
          }}
        />
      </AsyncRegion>
    </div>
  )
}
