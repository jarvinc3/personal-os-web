"use client"

import { BudgetSheet } from "@/src/modules/finance/budgets/components/budget-sheet"
import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { FinanceProgressHero } from "@/src/modules/finance/shared/components/layout/progress-hero"
import type { PlanningProgressTone } from "@/src/modules/finance/shared/components/planning-progress-card"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import {
  useBudget,
  useBudgetTransactions,
  useDeleteBudget,
  useRestoreBudget,
} from "@/src/modules/finance/shared/hooks/planning/use-budgets"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { budgetPctUsed } from "@/src/modules/finance/shared/lib/planning/budget-payloads"
import {
  BUDGET_LIST_QUERY_KEYS,
  budgetDetailQueryKey,
  budgetTransactionsQueryKey,
} from "@/src/modules/finance/shared/lib/ledger/delete-query-keys"
import { formatBudgetPeriodDate } from "@/src/modules/finance/shared/lib/planning/budgets-query"
import { filterCategoriesByType } from "@/src/modules/finance/shared/lib/catalog/category-tree"
import {
  financeErrorMessage,
  financeLoadErrorMessage,
} from "@/src/modules/finance/shared/lib/query/finance-error"
import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
import {
  formatFinanceMoney,
  parseFinanceMoney,
} from "@/src/modules/finance/shared/lib/money/money"
import { joinPlanningCaption } from "@/src/modules/finance/shared/lib/planning/planning-lists"
import { TransactionMovementRow } from "@/src/modules/finance/transactions"
import {
  FINANCE_BUDGET_PERIOD_LABEL,
  type FinanceBudget,
} from "@/src/modules/finance/shared/types/entities.types"
import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"
import { Button } from "@/src/shared/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/src/shared/components/ui/alert-dialog"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/format/accent-gradient"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import {
  ChartPieIcon,
  MoreVerticalIcon,
  PencilIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { useMemo, useState } from "react"

function budgetTone(
  pct: number | null,
  threshold: number
): PlanningProgressTone {
  if (pct === null) {
    return "info"
  }
  if (pct >= 100) {
    return "danger"
  }
  if (pct >= threshold) {
    return "warning"
  }
  return "info"
}

function budgetBadge(tone: PlanningProgressTone): {
  label: string
  variant: "danger" | "warning" | "info"
} {
  if (tone === "danger") {
    return { label: "Excedido", variant: "danger" }
  }
  if (tone === "warning") {
    return { label: "Alerta", variant: "warning" }
  }
  return { label: "En curso", variant: "info" }
}

/** One budget can carry several categories; the title lists them. */
function budgetTitle(budget: FinanceBudget): string {
  const list =
    budget.categories && budget.categories.length > 0
      ? budget.categories
      : budget.category
        ? [budget.category]
        : []
  if (list.length === 0) {
    return budget.name ?? "Sin categoría"
  }
  return list.map((entry) => entry.name).join(", ")
}

type FinanceBudgetDetailProps = {
  budgetId: string
}

export function BudgetDetailScreen({ budgetId }: FinanceBudgetDetailProps) {
  return (
    <FinanceGate>
      <BudgetDetailScreenBody budgetId={budgetId} />
    </FinanceGate>
  )
}

function BudgetDetailScreenBody({ budgetId }: FinanceBudgetDetailProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const display = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  const budgetQuery = useBudget(isEnabled, budgetId)
  const categoriesQuery = useCategories(isEnabled)
  const budget = budgetQuery.data ?? null
  const categories = filterCategoriesByType(
    categoriesQuery.data ?? [],
    "EXPENSE"
  )
  const { open: openBudgetSheet, setOpen: setOpenBudgetSheet } = useSheetParam(
    FINANCE_SHEET_KEYS.budget
  )

  const movementsQuery = useBudgetTransactions(isEnabled, budgetId)

  const movements = infiniteListItems(movementsQuery.data)
  const accent = budget?.category?.color ?? ACCENT_FALLBACK_COLOR
  const pct = budget
    ? budgetPctUsed(budget.amountSpent, budget.amountLimit)
    : null
  const progress = Math.min(100, Math.max(0, pct ?? 0))
  const remaining = budget
    ? (parseFinanceMoney(budget.amountLimit) ?? 0) -
      (parseFinanceMoney(budget.amountSpent) ?? 0)
    : 0
  const carriedOver = budget
    ? (parseFinanceMoney(budget.carriedOver ?? "0") ?? 0)
    : 0
  const effectiveLimit = budget
    ? (parseFinanceMoney(budget.effectiveLimit ?? budget.amountLimit) ?? 0)
    : 0
  const budgetTitleText = budget ? budgetTitle(budget) : "Presupuesto"
  const tone = budget ? budgetTone(pct, budget.alertThresholdPct ?? 80) : "info"
  const badge = budgetBadge(tone)
  const deleteBudget = useDeleteBudget()
  const restoreBudget = useRestoreBudget()
  const { open: optionsOpen, setOpen: setOptionsOpen } = useSheetParam(
    FINANCE_SHEET_KEYS.budgetOptions
  )
  const [confirmOpen, setConfirmOpen] = useState(false)

  async function onDeleteBudget() {
    if (!budget) {
      return
    }
    try {
      const budgetId = budget.id
      await deleteBudget.mutateAsync(budgetId)
      setConfirmOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [
          budgetDetailQueryKey(budgetId),
          budgetTransactionsQueryKey(budgetId),
        ],
        listKeys: BUDGET_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financePlanning,
      })
      showUndoToast("Presupuesto eliminado", () =>
        restoreBudget.mutate(budgetId, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  const headerActions = useMemo(
    () => (
      <>
        <Button
          variant="outline"
          size="icon"
          className="size-9 rounded-full"
          aria-label="Opciones del presupuesto"
          onClick={() => setOptionsOpen(true)}
        >
          <MoreVerticalIcon className="size-4.5" />
        </Button>
      </>
    ),
    [setOptionsOpen]
  )

  const handleBack = useBackTo(APP_ROUTES.app.financeBudgets)

  usePageHeader(
    {
      variant: "secondary",
      title: budgetTitleText,
      onBack: handleBack,
      actions: headerActions,
      accentColor: accent,
    },
    [handleBack, budgetTitleText, accent, headerActions]
  )

  if (budgetQuery.isPending && !budget) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (!budget) {
    return (
      <MissingRecord
        icon={ChartPieIcon}
        title="No encontramos este presupuesto"
        description="Puede que se haya borrado o que su periodo ya haya terminado."
        backHref={APP_ROUTES.app.financePlanning}
        backLabel="Volver a Planificación"
      />
    )
  }

  const periodLabel =
    FINANCE_BUDGET_PERIOD_LABEL[budget.periodType] ?? budget.periodType
  const periodRange = `${formatBudgetPeriodDate(budget.periodStart, display.locale)} – ${formatBudgetPeriodDate(budget.periodEnd, display.locale)}`
  const emoji = budget.category?.icon

  return (
    <>
      {budgetQuery.error ? (
        <div className="mb-3">
          <ErrorState
            message={financeLoadErrorMessage(budgetQuery.error)}
            onRetry={() => void budgetQuery.refetch()}
            isRetrying={budgetQuery.isFetching}
          />
        </div>
      ) : null}

      <FinanceProgressHero
        accent={accent}
        media={
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/20 text-lg">
            {emoji ?? <ChartPieIcon className="size-6" />}
          </span>
        }
        title={budgetTitleText}
        badge={badge}
        subtitle={joinPlanningCaption(periodLabel, periodRange)}
        metricLabel="Gastado"
        metricValue={formatFinanceMoney(budget.amountSpent, display)}
        progress={progress}
        startCaption={`${Math.round(progress)}% del tope`}
        endCaption={
          carriedOver !== 0
            ? `Tope efectivo ${formatFinanceMoney(effectiveLimit, display)}`
            : `Tope ${formatFinanceMoney(budget.amountLimit, display)}`
        }
        footnote={
          <>
            {remaining < 0
              ? `Excedido en ${formatFinanceMoney(Math.abs(remaining), display)}`
              : `Quedan ${formatFinanceMoney(remaining, display)}`}
            {` · alerta al ${budget.alertThresholdPct}%`}
            {carriedOver !== 0
              ? ` · arrastre ${formatFinanceMoney(carriedOver, display)}`
              : ""}
          </>
        }
      />

      <div className="mx-4 flex flex-col gap-3">
        {movementsQuery.isError ? (
          <ErrorState
            message={financeLoadErrorMessage(movementsQuery.error)}
            onRetry={() => void movementsQuery.refetch()}
            isRetrying={movementsQuery.isFetching}
          />
        ) : null}

        <SummarySection title="Movimientos del periodo" icon={ChartPieIcon}>
          <AsyncRegion
            pending={movementsQuery.isPending}
            pendingFallback={
              <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
                {Array.from({ length: 4 }, (_, index) => (
                  <Skeleton key={index} className="h-12 w-full rounded-xl" />
                ))}
              </div>
            }
            empty={!movementsQuery.isError && movements.length === 0}
            emptyFallback={
              <Empty className="py-10">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <ChartPieIcon />
                  </EmptyMedia>
                  <EmptyTitle>Sin gastos en este periodo</EmptyTitle>
                  <EmptyDescription>
                    Un gasto aparece aquí cuando tiene esta categoría y cae
                    dentro de las fechas del presupuesto.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            }
          >
            {movements.map((movement) => (
              <TransactionMovementRow
                key={movement.id}
                transaction={movement}
                categories={categories}
                display={display}
                href={APP_ROUTES.app.financeTransaction(movement.id)}
              />
            ))}
          </AsyncRegion>

          <InfiniteListSentinel
            hasNextPage={movementsQuery.hasNextPage}
            isFetchingNextPage={movementsQuery.isFetchingNextPage}
            onLoadMore={() => void movementsQuery.fetchNextPage()}
          />
        </SummarySection>
      </div>

      <RecordOptionsSheet
        open={optionsOpen}
        onOpenChange={setOptionsOpen}
        description={budgetTitleText}
        options={[
          {
            id: "edit",
            title: "Editar presupuesto",
            icon: PencilIcon,
            onPress: () => {
              setOptionsOpen(false)
              setOpenBudgetSheet(true)
            },
          },
          {
            id: "delete",
            title: "Eliminar",
            icon: Trash2Icon,
            destructive: true,
            disabled: deleteBudget.isPending,
            onPress: () => setConfirmOpen(true),
          },
        ]}
      />

      <AlertDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          if (!open && !deleteBudget.isPending) {
            setConfirmOpen(false)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Trash2Icon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>¿Eliminar “{budgetTitleText}”?</AlertDialogTitle>
            <AlertDialogDescription>
              Deja de seguir el gasto de esa categoría. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteBudget.isPending}>
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteBudget.isPending}
              onClick={() => void onDeleteBudget()}
            >
              {deleteBudget.isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
              )}
              {deleteBudget.isPending ? "Eliminando..." : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BudgetSheet
        open={openBudgetSheet}
        onOpenChange={setOpenBudgetSheet}
        budget={budget}
        categories={categories}
        pending={budgetQuery.isFetching}
      />
    </>
  )
}
