"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useId, useMemo } from "react"
import { useForm, useWatch } from "react-hook-form"

import { boundsForPeriod } from "@/src/modules/finance/shared/lib/planning/budget-payloads"
import { toBudgetFormValues } from "@/src/modules/finance/budgets/lib/budget-form-values"
import { filterCategoriesByType } from "@/src/modules/finance/shared/lib/catalog/category-tree"
import { previousMonthsBounds } from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import { visibleTransactionTotals } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import { useDiscardChanges } from "@/src/modules/finance/shared/hooks/forms/use-discard-changes"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useAllTransactions } from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceBudget,
  FinanceCategory,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  budgetSchema,
  type BudgetFormValues,
} from "@/src/modules/finance/budgets/lib/budget-form"
import { usePicker } from "@/src/shared/hooks/use-picker"

export function useBudgetSheetController({
  open,
  onOpenChange,
  budget,
  categories,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  budget: FinanceBudget | null
  categories: FinanceCategory[]
}) {
  const { config, formatLocale } = useFinanceEnabled()
  const baseCurrency = config.baseCurrency
  const expenseCategories = useMemo(
    () => filterCategoriesByType(categories, "EXPENSE"),
    [categories]
  )
  const hasCategories = expenseCategories.length > 0
  const includeChildrenId = useId()
  const recurringId = useId()
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    trigger,
    formState: { errors, isDirty },
  } = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetSchema),
    defaultValues: toBudgetFormValues({
      budget,
      monthStartDay: config.monthStartDay,
    }),
  })
  const { requestOpenChange, discardChangesDialog } = useDiscardChanges({
    isDirty,
    onOpenChange,
  })
  const categoryIds = useWatch({ control, name: "categoryIds" })
  const { picker, openPicker, closeHandlerFor } = usePicker<
    "none" | "category"
  >("none")
  const selectedCategories = useMemo(
    () =>
      categoryIds
        .map((categoryId) =>
          categories.find((category) => category.id === categoryId)
        )
        .filter((category): category is FinanceCategory => Boolean(category)),
    [categories, categoryIds]
  )
  const display: FinanceMoneyDisplay = {
    currency: baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }
  const averageMonthlySpend = useBudgetAverageSpend(open, categoryIds)
  const periodType = useWatch({ control, name: "periodType" })
  const periodStart = useWatch({ control, name: "periodStart" })
  const periodEnd = useWatch({ control, name: "periodEnd" })

  useEffect(() => {
    if (open) {
      reset(
        toBudgetFormValues({
          budget,
          monthStartDay: config.monthStartDay,
        })
      )
    }
  }, [open, budget, reset, config.monthStartDay])

  useEffect(() => {
    if (!open || budget || periodType === "CUSTOM") {
      return
    }
    const bounds = boundsForPeriod(periodType, {
      monthStartDay: config.monthStartDay,
    })
    setValue("periodStart", bounds.periodStart)
    setValue("periodEnd", bounds.periodEnd)
  }, [open, budget, periodType, setValue, config.monthStartDay])

  return {
    control,
    errors,
    trigger,
    handleSubmit,
    setValue,
    categoryIds,
    selectedCategories,
    baseCurrency,
    averageMonthlySpend,
    display,
    isCustom: periodType === "CUSTOM",
    periodStart,
    periodEnd,
    includeChildrenId,
    recurringId,
    hasCategories,
    picker,
    openPicker,
    closeCategoryPicker: closeHandlerFor("category"),
    requestOpenChange,
    discardChangesDialog,
  }
}

function useBudgetAverageSpend(open: boolean, categoryIds: string[]) {
  const historyRange = useMemo(() => previousMonthsBounds(new Date(), 3), [])
  const historyQuery = useAllTransactions(open && categoryIds.length > 0, {
    type: "DEBIT",
    dateFrom: historyRange.dateFrom,
    dateTo: historyRange.dateTo,
  })
  return useMemo(() => {
    const selected = new Set(categoryIds)
    const items = (historyQuery.data ?? []).filter(
      (item) => item.categoryId && selected.has(item.categoryId)
    )
    if (items.length === 0) {
      return null
    }
    const { expenses } = visibleTransactionTotals(items)
    return expenses > 0 ? expenses / 3 : null
  }, [historyQuery.data, categoryIds])
}
