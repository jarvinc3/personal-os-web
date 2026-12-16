"use client"

import { ArrowLeftRightIcon, PlusIcon } from "lucide-react"

import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { TransactionRowActionDialogs } from "@/src/modules/finance/transactions/components/transactions-list/row-actions/transaction-row-action-dialogs"
import { InstrumentMovementsFilterSheet } from "@/src/modules/finance/transactions/components/transactions-list/instrument-movements-filter-sheet"
import { InstrumentMovementsGroups } from "@/src/modules/finance/transactions/components/transactions-list/instrument-movements-groups"
import { InstrumentMovementsToolbar } from "@/src/modules/finance/transactions/components/transactions-list/instrument-movements-toolbar"
import { useTransactionRowActions } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"
import {
  useInstrumentMovements,
  type FinanceMovementsSource,
} from "@/src/modules/finance/transactions/components/transactions-list/use-instrument-movements"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

type FinanceInstrumentMovementsProps = {
  enabled: boolean
  display: FinanceMoneyDisplay
  sources: readonly FinanceMovementsSource[]
  emptyLabel: string
  emptyDescription: string
  onCreate: () => void
  createLabel: string
}

export function FinanceInstrumentMovements({
  enabled,
  display,
  sources,
  emptyLabel,
  emptyDescription,
  onCreate,
  createLabel,
}: FinanceInstrumentMovementsProps) {
  const movements = useInstrumentMovements({ enabled, display, sources })
  const rowActions = useTransactionRowActions()

  return (
    <div className="flex flex-col gap-4">
      {movements.showToolbar ? (
        <InstrumentMovementsToolbar
          search={movements.search}
          onSearchChange={movements.setSearch}
          filtersActive={movements.filtersActive}
          onOpenFilters={() => movements.setFiltersOpen(true)}
        />
      ) : null}

      {movements.loadErrorMessage ? (
        <ErrorState
          message={movements.loadErrorMessage}
          onRetry={movements.retryMovements}
          isRetrying={movements.isRetrying}
        />
      ) : null}

      <AsyncRegion
        pending={movements.isPending}
        pendingFallback={
          <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        }
        empty={movements.isEmpty}
        emptyFallback={
          <Empty className="py-10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ArrowLeftRightIcon />
              </EmptyMedia>
              <EmptyTitle>
                {movements.queryNarrowed
                  ? "Ningún movimiento coincide"
                  : emptyLabel}
              </EmptyTitle>
              <EmptyDescription>
                {movements.queryNarrowed
                  ? "Prueba con otro tipo, otra fecha o borra la búsqueda."
                  : emptyDescription}
              </EmptyDescription>
            </EmptyHeader>
            {movements.queryNarrowed ? null : (
              <EmptyContent>
                <Button onClick={onCreate}>
                  <PlusIcon />
                  {createLabel}
                </Button>
              </EmptyContent>
            )}
          </Empty>
        }
      >
        <InstrumentMovementsGroups
          groups={movements.groups}
          categories={movements.categories}
          display={display}
          sources={sources}
          rowActions={rowActions}
        />
      </AsyncRegion>

      <InstrumentMovementsFilterSheet
        open={movements.filtersOpen}
        onOpenChange={movements.setFiltersOpen}
        flow={movements.flow}
        onFlowChange={movements.setFlow}
        dateFrom={movements.dateFrom}
        onDateFromChange={movements.setDateFrom}
        dateTo={movements.dateTo}
        onDateToChange={movements.setDateTo}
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
    </div>
  )
}
