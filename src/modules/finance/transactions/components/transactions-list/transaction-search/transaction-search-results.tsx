"use client"

import { EraserIcon, SearchIcon } from "lucide-react"

import { recordOptionsToRowActions } from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { TransactionMovementRow } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-movement-row"
import type { TransactionSearchPanel } from "@/src/modules/finance/transactions/components/transactions-list/use-search-panel"
import type { TransactionRowActions } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import { Button } from "@/src/shared/components/ui/button"
import { CommandGroup, CommandItem } from "@/src/shared/components/ui/command"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

type TransactionSearchResultsProps = {
  panel: TransactionSearchPanel
  categories: readonly FinanceCategory[]
  display: FinanceMoneyDisplay
  rowActions: TransactionRowActions
  onSelect: (id: string) => void
}

export function TransactionSearchResults({
  panel,
  categories,
  display,
  rowActions,
  onSelect,
}: TransactionSearchResultsProps) {
  if (!panel.showResults) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
        <SearchIcon className="size-6" aria-hidden />
        <p>Escribe un comercio o una descripción para buscar.</p>
      </div>
    )
  }

  if (panel.resultsQuery.isError) {
    return (
      <ErrorState
        message={financeErrorMessage(panel.resultsQuery.error)}
        onRetry={() => void panel.resultsQuery.refetch()}
        isRetrying={panel.resultsQuery.isFetching}
      />
    )
  }

  if (panel.isDebouncing || panel.resultsQuery.isPending) {
    return (
      <div className="flex flex-col gap-2 p-1" aria-hidden>
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-12 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  if (panel.items.length === 0) {
    return (
      <Empty className="py-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <SearchIcon />
          </EmptyMedia>
          <EmptyTitle>Sin resultados</EmptyTitle>
          <EmptyDescription>
            Ningún movimiento coincide con «{panel.debouncedSearch}».
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={panel.clearSearch}
          >
            <EraserIcon />
            Limpiar búsqueda
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <CommandGroup heading="Resultados" className="flex flex-col gap-2 p-1">
      {panel.items.map((transaction) => (
        <CommandItem
          key={transaction.id}
          value={transaction.id}
          onSelect={() => onSelect(transaction.id)}
          className="shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-border bg-card p-0 text-foreground transition-colors hover:bg-muted/50 data-selected:border-ring data-selected:bg-muted/50 data-selected:ring-[3px] data-selected:ring-ring/50 [&>svg]:hidden"
        >
          <RowActionSurface
            className="w-full"
            actions={recordOptionsToRowActions(
              rowActions.optionsFor(transaction)
            )}
          >
            <TransactionMovementRow
              transaction={transaction}
              categories={categories}
              display={display}
              showChevron
            />
          </RowActionSurface>
        </CommandItem>
      ))}
    </CommandGroup>
  )
}
