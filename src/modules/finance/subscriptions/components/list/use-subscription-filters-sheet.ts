"use client"

import {
  ArrowDownWideNarrowIcon,
  CreditCardIcon,
  TagsIcon,
  type LucideIcon,
} from "lucide-react"

import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { useCards } from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import { useSubscriptions } from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import {
  EMPTY_SUBSCRIPTION_FILTERS,
  SUBSCRIPTION_SORT_LABEL,
  subscriptionListQuery,
  subscriptionMethodLabel,
  type SubscriptionFilters,
} from "@/src/modules/finance/subscriptions/lib/subscription-filters"
import { usePicker } from "@/src/shared/hooks/use-picker"

export type SubscriptionFilterRow = {
  key: string
  label: string
  value: string
  icon: LucideIcon
  onPress: () => void
}

type SubscriptionFiltersSheetInput = {
  open: boolean
  isEnabled: boolean
  filters: SubscriptionFilters
  onChange: (next: SubscriptionFilters) => void
}

function categoryLabel(
  filters: SubscriptionFilters,
  categories: readonly FinanceCategory[]
): string {
  if (filters.categoryIds.length === 0) {
    return "Todas"
  }
  if (filters.categoryIds.length === 1) {
    return (
      categories.find((item) => item.id === filters.categoryIds[0])?.name ??
      "1 categoría"
    )
  }
  return `${filters.categoryIds.length} categorías`
}

export function useSubscriptionFiltersSheet({
  open,
  isEnabled,
  filters,
  onChange,
}: SubscriptionFiltersSheetInput) {
  const categoriesQuery = useCategories(open)
  const accountsQuery = useAccounts(open)
  const cardsQuery = useCards(open)
  const institutionsQuery = useInstitutions(open)
  const previewQuery = useSubscriptions(
    isEnabled && open,
    subscriptionListQuery(filters)
  )
  const categories = categoriesQuery.data ?? []
  const accounts = accountsQuery.data ?? []
  const cards = cardsQuery.data ?? []
  const institutions = institutionsQuery.data ?? []
  const resultCount = infiniteListItems(previewQuery.data).length
  const { picker, openPicker, closeHandlerFor } = usePicker<
    "none" | "destination" | "category" | "sort"
  >("none")
  const methodLabel = subscriptionMethodLabel({
    method: filters.method,
    accounts,
    cards,
  })

  const rows: SubscriptionFilterRow[] = [
    {
      key: "method",
      label: "Método de pago",
      value: methodLabel ?? "Todos",
      icon: CreditCardIcon,
      onPress: () => openPicker("destination"),
    },
    {
      key: "category",
      label: "Categoría",
      value: categoryLabel(filters, categories),
      icon: TagsIcon,
      onPress: () => openPicker("category"),
    },
    {
      key: "sort",
      label: "Ordenar por",
      value: SUBSCRIPTION_SORT_LABEL[filters.sort],
      icon: ArrowDownWideNarrowIcon,
      onPress: () => openPicker("sort"),
    },
  ]

  return {
    categories,
    accounts,
    cards,
    institutions,
    previewQuery,
    resultCount,
    picker,
    openPicker,
    closeHandlerFor,
    rows,
    clearFilters: () => onChange(EMPTY_SUBSCRIPTION_FILTERS),
  }
}
