"use client"

import { ArchiveIcon, RotateCcwIcon } from "lucide-react"

import { ArchivedRecycleBinRow } from "@/src/modules/finance/recycle-bin/components/recycle-bin-archived-row"
import { DeletedRecycleBinRow } from "@/src/modules/finance/recycle-bin/components/recycle-bin-deleted-row"
import { RecycleBinList } from "@/src/modules/finance/recycle-bin/components/recycle-bin-list"
import type { RecycleBinRestoreInput } from "@/src/modules/finance/shared/hooks/accounts/use-recycle-bin"
import type {
  FinanceArchivedRecord,
  FinanceDeletedRecord,
} from "@/src/modules/finance/shared/types/api.types"
import { InfiniteListErrorFooter } from "@/src/shared/components/feedback/infinite-list-error-footer"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs"
import type { InfiniteListErrorState } from "@/src/shared/lib/feedback/infinite-list-error"
import { useTabsBehavior } from "@/src/shared/hooks/use-tabs-behavior"

type RecycleBinRestore = {
  disabled: boolean
  onRestore: (input: RecycleBinRestoreInput) => void
}

type RecycleBinPagination = {
  hasNextPage: boolean
  isFetchingNextPage: boolean
  errorState: Exclude<InfiniteListErrorState, "full">
  onLoadMore: () => void
}

type RecycleBinTabsProps = {
  archived: readonly FinanceArchivedRecord[]
  deleted: readonly FinanceDeletedRecord[]
  locale: string
  restore: RecycleBinRestore
  pagination: RecycleBinPagination
}

export function RecycleBinTabs({
  archived,
  deleted,
  locale,
  restore,
  pagination,
}: RecycleBinTabsProps) {
  const tabsBehavior = useTabsBehavior({ defaultValue: "archived" })

  return (
    <Tabs {...tabsBehavior} className="flex flex-col gap-4">
      <TabsList className="w-full rounded-2xl bg-muted">
        <TabsTrigger value="archived" className="rounded-2xl py-3">
          <ArchiveIcon className="size-4 shrink-0" />
          Archivados
          {archived.length > 0 ? (
            <span className="text-xs text-muted-foreground tabular-nums">
              {archived.length}
            </span>
          ) : null}
        </TabsTrigger>
        <TabsTrigger value="deleted" className="rounded-2xl py-3">
          <RotateCcwIcon className="size-4 shrink-0" />
          Eliminados
        </TabsTrigger>
      </TabsList>

      <TabsContent value="archived" className="flex flex-col">
        <RecycleBinList
          title="Archivados"
          emptyTitle="Sin archivados"
          emptyDescription="Las cuentas, tarjetas o préstamos que archives aparecen aquí."
          rows={archived.map((record, index) => (
            <ArchivedRecycleBinRow
              key={`${record.type}-${record.id}`}
              record={record}
              isLast={index === archived.length - 1}
              restoreDisabled={restore.disabled}
              onRestore={restore.onRestore}
            />
          ))}
        />
      </TabsContent>

      <TabsContent value="deleted" className="flex flex-col">
        <RecycleBinList
          title="Eliminados"
          emptyTitle="Sin eliminados"
          emptyDescription="Los registros que borres aparecen aquí mientras se puedan recuperar."
          rows={deleted.map((record, index) => (
            <DeletedRecycleBinRow
              key={`${record.type}-${record.id}`}
              record={record}
              locale={locale}
              isLast={index === deleted.length - 1}
              restoreDisabled={restore.disabled}
              onRestore={restore.onRestore}
            />
          ))}
        />
        {pagination.errorState === "inline" ? (
          <InfiniteListErrorFooter
            title="No se pudieron cargar más registros"
            isRetrying={pagination.isFetchingNextPage}
            onRetry={pagination.onLoadMore}
          />
        ) : (
          <InfiniteListSentinel
            hasNextPage={pagination.hasNextPage}
            isFetchingNextPage={pagination.isFetchingNextPage}
            onLoadMore={pagination.onLoadMore}
          />
        )}
      </TabsContent>
    </Tabs>
  )
}
