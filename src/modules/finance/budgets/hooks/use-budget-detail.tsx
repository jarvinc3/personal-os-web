"use client"

import { useMemo } from "react"
import { MoreVerticalIcon } from "lucide-react"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useBudgetRemoval } from "@/src/modules/finance/budgets/hooks/use-budget-removal"
import { budgetDisplayTitle } from "@/src/modules/finance/budgets/lib/budget-title"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import {
  useBudget,
  useBudgetTransactions,
} from "@/src/modules/finance/shared/hooks/planning/use-budgets"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { budgetPctUsed } from "@/src/modules/finance/shared/lib/planning/budget-payloads"
import { formatBudgetPeriodDate } from "@/src/modules/finance/shared/lib/planning/budgets-query"
import { filterCategoriesByType } from "@/src/modules/finance/shared/lib/catalog/category-tree"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import { FINANCE_BUDGET_PERIOD_LABEL } from "@/src/modules/finance/shared/types/entities.types"
import type { PlanningProgressTone } from "@/src/modules/finance/shared/components/planning-progress-card"
import { BUDGET_ALERT_THRESHOLD_DEFAULT_PCT } from "@/src/modules/finance/budgets/lib/budget-thresholds"
import { Button } from "@/src/shared/components/ui/button"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/format/accent-gradient"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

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
    budgetTitleText: budget ? budgetDisplayTitle(budget) : "Presupuesto",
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

export function useBudgetDetailScreen(budgetId: string) {
  const model = useBudgetDetailModel(budgetId)
  const removal = useBudgetRemoval({ budget: model.budget })
  const { open: optionsOpen, setOpen: setOptionsOpen } = useSheetParam(
    FINANCE_SHEET_KEYS.budgetOptions
  )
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
        onClick={() => setOptionsOpen(true)}
      >
        <MoreVerticalIcon className="size-4.5" />
      </Button>
    ),
    [setOptionsOpen]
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
    optionsOpen,
    setOptionsOpen,
    requestDelete: removal.requestDelete,
    deleteDialog: removal.deleteDialog,
    busy: removal.busy,
    openBudgetSheet,
    setOpenBudgetSheet,
  }
}

export type BudgetDetailState = ReturnType<typeof useBudgetDetailScreen>
