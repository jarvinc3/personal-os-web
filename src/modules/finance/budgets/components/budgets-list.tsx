"use client"

import { BudgetDeleteDialog } from "@/src/modules/finance/budgets/components/budget-delete-dialog"
import { BudgetListRow } from "@/src/modules/finance/budgets/components/budget-list-row"
import { BudgetSheet } from "@/src/modules/finance/budgets/components/budget-sheet"
import { useBudgetRemoval } from "@/src/modules/finance/budgets/hooks/use-budget-removal"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import {
  useBudget,
  useBudgets,
} from "@/src/modules/finance/shared/hooks/planning/use-budgets"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useSheetQueryEntity } from "@/src/modules/finance/shared/hooks/forms/use-sheet-entity"
import { filterCategoriesByType } from "@/src/modules/finance/shared/lib/catalog/category-tree"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { ChartPieIcon, PlusIcon } from "lucide-react"
import { Button } from "@/src/shared/components/ui/button"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import {
  FINANCE_LIST_PAGE_SIZE,
  infiniteListItems,
} from "@/src/modules/finance/shared/lib/query/finance-query-options"

type FinanceBudgetsListProps = {
  enabled: boolean
  display: FinanceMoneyDisplay
}

export function FinanceBudgetsList({
  enabled,
  display,
}: FinanceBudgetsListProps) {
  const removal = useBudgetRemoval({ stayOnPage: true })
  const {
    open: openBudgetSheet,
    sheetId: budgetSheetId,
    setOpen: setOpenBudgetSheet,
  } = useSheetParam(FINANCE_SHEET_KEYS.budget)
  const categoriesQuery = useCategories(enabled)
  const categories = filterCategoriesByType(
    categoriesQuery.data ?? [],
    "EXPENSE"
  )
  const listQuery = useBudgets(enabled, { limit: FINANCE_LIST_PAGE_SIZE })
  const items = infiniteListItems(listQuery.data)
  const listedEditing = budgetSheetId
    ? (items.find((budget) => budget.id === budgetSheetId) ?? null)
    : null
  const budgetQuery = useBudget(
    enabled && openBudgetSheet && Boolean(budgetSheetId) && !listedEditing,
    budgetSheetId
  )
  const editing = useSheetQueryEntity(
    openBudgetSheet,
    budgetSheetId,
    listedEditing
      ? { data: listedEditing, isPending: false, isError: false }
      : budgetQuery,
    setOpenBudgetSheet
  )

  return (
    <div className="flex flex-col gap-6">
      {listQuery.isError ? (
        <ErrorState
          message={financeErrorMessage(listQuery.error)}
          onRetry={() => void listQuery.refetch()}
          isRetrying={listQuery.isFetching}
        />
      ) : null}

      <div className="flex flex-col gap-2">
        <AsyncRegion
          pending={listQuery.isPending && !listQuery.data}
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
                  <ChartPieIcon />
                </EmptyMedia>
                <EmptyTitle>No hay presupuestos</EmptyTitle>
                <EmptyDescription>
                  Crea un tope por categoría y periodo para ver cuánto llevas
                  gastado.
                </EmptyDescription>
              </EmptyHeader>
              <Button onClick={() => setOpenBudgetSheet(true, null)}>
                <PlusIcon />
                Crear presupuesto
              </Button>
            </Empty>
          }
        >
          {items.map((budget) => (
            <BudgetListRow
              key={budget.id}
              budget={budget}
              display={display}
              busy={removal.busy}
              onEdit={() => setOpenBudgetSheet(true, budget.id)}
              onDelete={() => removal.requestDelete(budget)}
            />
          ))}
        </AsyncRegion>
        <InfiniteListSentinel
          hasNextPage={listQuery.hasNextPage}
          isFetchingNextPage={listQuery.isFetchingNextPage}
          onLoadMore={() => void listQuery.fetchNextPage()}
        />
      </div>

      <BudgetSheet
        open={openBudgetSheet}
        onOpenChange={setOpenBudgetSheet}
        pending={Boolean(budgetSheetId) && !editing}
        budget={editing}
        categories={categories}
      />

      <BudgetDeleteDialog {...removal.deleteDialog} />
    </div>
  )
}
