"use client"

import { useMemo, useState } from "react"
import { MoreVerticalIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import {
  useBudget,
  useBudgetTransactions,
  useDeleteBudget,
  useRestoreBudget,
} from "@/src/modules/finance/shared/hooks/planning/use-budgets"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { budgetPctUsed } from "@/src/modules/finance/shared/lib/planning/budget-payloads"
import { formatBudgetPeriodDate } from "@/src/modules/finance/shared/lib/planning/budgets-query"
import { filterCategoriesByType } from "@/src/modules/finance/shared/lib/catalog/category-tree"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import {
  BUDGET_LIST_QUERY_KEYS,
  budgetDetailQueryKey,
  budgetTransactionsQueryKey,
} from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import {
  FINANCE_BUDGET_PERIOD_LABEL,
  type FinanceBudget,
} from "@/src/modules/finance/shared/types/entities.types"
import type { PlanningProgressTone } from "@/src/modules/finance/shared/components/planning-progress-card"
import { BUDGET_ALERT_THRESHOLD_DEFAULT_PCT } from "@/src/modules/finance/budgets/lib/budget-thresholds"
import { Button } from "@/src/shared/components/ui/button"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/format/accent-gradient"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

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

function useBudgetDetailModel(budgetId: string) {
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
  const movementsQuery = useBudgetTransactions(isEnabled, budgetId)
  const movements = infiniteListItems(movementsQuery.data)
  const pct = budget
    ? budgetPctUsed(budget.amountSpent, budget.amountLimit)
    : null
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
  const tone = budget
    ? budgetTone(
        pct,
        budget.alertThresholdPct ?? BUDGET_ALERT_THRESHOLD_DEFAULT_PCT
      )
    : "info"

  return {
    isEnabled,
    display,
    budgetQuery,
    budget,
    categories,
    movementsQuery,
    movements,
    accent: budget?.category?.color ?? ACCENT_FALLBACK_COLOR,
    progress: Math.min(100, Math.max(0, pct ?? 0)),
    remaining,
    carriedOver,
    effectiveLimit,
    budgetTitleText: budget ? budgetTitle(budget) : "Presupuesto",
    badge: budgetBadge(tone),
    periodLabel: budget
      ? (FINANCE_BUDGET_PERIOD_LABEL[budget.periodType] ?? budget.periodType)
      : "",
    periodRange: budget
      ? `${formatBudgetPeriodDate(budget.periodStart, display.locale)} – ${formatBudgetPeriodDate(budget.periodEnd, display.locale)}`
      : "",
    emoji: budget?.category?.icon,
  }
}

function useBudgetDelete({
  budget,
  budgetId,
}: {
  budget: FinanceBudget | null
  budgetId: string
}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const { open: optionsOpen, setOpen: setOptionsOpen } = useSheetParam(
    FINANCE_SHEET_KEYS.budgetOptions
  )
  const deleteBudget = useDeleteBudget()
  const restoreBudget = useRestoreBudget()

  async function onDeleteBudget() {
    if (!budget) {
      return
    }
    try {
      const removedId = budget.id
      await deleteBudget.mutateAsync(removedId)
      setConfirmOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [
          budgetDetailQueryKey(removedId),
          budgetTransactionsQueryKey(removedId),
        ],
        listKeys: BUDGET_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financePlanning,
      })
      showUndoToast("Presupuesto eliminado", () =>
        restoreBudget.mutate(removedId, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return {
    optionsOpen,
    setOptionsOpen,
    confirmOpen,
    setConfirmOpen,
    onDeleteBudget,
    isDeleting: deleteBudget.isPending,
    budgetId,
  }
}

export function useBudgetDetailScreen(budgetId: string) {
  const model = useBudgetDetailModel(budgetId)
  const remove = useBudgetDelete({ budget: model.budget, budgetId })
  const { open: openBudgetSheet, setOpen: setOpenBudgetSheet } = useSheetParam(
    FINANCE_SHEET_KEYS.budget
  )

  const headerActions = useMemo(
    () => (
      <Button
        variant="outline"
        size="icon"
        className="size-9 rounded-full"
        aria-label="Opciones del presupuesto"
        onClick={() => remove.setOptionsOpen(true)}
      >
        <MoreVerticalIcon className="size-4.5" />
      </Button>
    ),
    [remove.setOptionsOpen]
  )

  const handleBack = useBackTo(APP_ROUTES.app.financeBudgets)

  usePageHeader(
    {
      variant: "secondary",
      title: model.budgetTitleText,
      onBack: handleBack,
      actions: headerActions,
      accentColor: model.accent,
    },
    [handleBack, model.budgetTitleText, model.accent, headerActions]
  )

  return {
    ...model,
    ...remove,
    openBudgetSheet,
    setOpenBudgetSheet,
  }
}

export type BudgetDetailState = ReturnType<typeof useBudgetDetailScreen>
