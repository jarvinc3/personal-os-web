"use client"

import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { SearchIcon, XIcon } from "lucide-react"
import { useEffect } from "react"

import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { recordOptionsToRowActions } from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import { TransactionMovementRow } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-movement-row"
import { searchPresence } from "@/src/modules/finance/transactions/components/transactions-list/search-presence"
import type { TransactionSearchPanel } from "@/src/modules/finance/transactions/components/transactions-list/use-search-panel"
import type { TransactionRowActions } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"
import { containResultsWheel } from "@/src/modules/finance/transactions/lib/search-results-wheel"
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
import { Separator } from "@/src/shared/components/ui/separator"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

type TransactionSearchResultsProps = {
  panel: TransactionSearchPanel
  categories: FinanceCategory[]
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
  const reduceMotion = useReducedMotion() === true
  const presence = searchPresence(reduceMotion)
  const { resultsRef, showPanel } = panel

  useEffect(() => {
    const node = resultsRef.current
    if (!showPanel || !node) {
      return
    }
    node.addEventListener("wheel", containResultsWheel, { passive: false })
    return () => node.removeEventListener("wheel", containResultsWheel)
  }, [resultsRef, showPanel])

  return (
    <AnimatePresence>
      {showPanel ? (
        <motion.div
          key="search-results"
          id={panel.listId}
          role="listbox"
          aria-label="Resultados de búsqueda"
          initial={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
          transition={presence}
          className="absolute inset-x-0 top-full z-50 flex h-[50vh] min-h-[50vh] flex-col overflow-hidden rounded-t-none rounded-b-2xl border border-t-0 border-border bg-popover shadow-2xl"
        >
          <Separator />
          <div
            ref={resultsRef}
            className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain p-2"
          >
            {panel.resultsQuery.isError ? (
              <ErrorState
                message={financeErrorMessage(panel.resultsQuery.error)}
                onRetry={() => void panel.resultsQuery.refetch()}
                isRetrying={panel.resultsQuery.isFetching}
              />
            ) : panel.resultsQuery.isPending ? (
              <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
                {Array.from({ length: 3 }, (_, index) => (
                  <Skeleton key={index} className="h-12 w-full rounded-xl" />
                ))}
              </div>
            ) : panel.items.length === 0 ? (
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
                    <XIcon />
                    Limpiar
                  </Button>
                </EmptyContent>
              </Empty>
            ) : (
              panel.items.map((transaction) => (
                <div
                  key={transaction.id}
                  role="option"
                  aria-selected={false}
                  className="shrink-0 overflow-hidden rounded-2xl border border-border"
                >
                  <RowActionSurface
                    actions={recordOptionsToRowActions(
                      rowActions.optionsFor(transaction)
                    )}
                  >
                    <TransactionMovementRow
                      transaction={transaction}
                      categories={categories}
                      display={display}
                      onPress={() => {
                        panel.close()
                        onSelect(transaction.id)
                      }}
                    />
                  </RowActionSurface>
                </div>
              ))
            )}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
