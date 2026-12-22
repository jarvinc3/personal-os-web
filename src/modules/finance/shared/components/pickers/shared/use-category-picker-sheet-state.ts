"use client"

import { useEffect, useMemo, useState } from "react"

import {
  filterCategoriesByType,
  groupCategoriesByParent,
  searchCategoryGroups,
  sortCategoriesNewestFirst,
} from "@/src/modules/finance/shared/lib/catalog/category-tree"
import type {
  FinanceCategory,
  FinanceCategoryType,
} from "@/src/modules/finance/shared/types/entities.types"
import { foldSearchText } from "@/src/shared/lib/format/search-text"

type CategoryPickerSheetStateInput = {
  open: boolean
  categories: FinanceCategory[]
  categoryType: FinanceCategoryType | undefined
  initialCategoryType: FinanceCategoryType | undefined
  onlyParents: boolean
  excludeIds: string[]
  noneLabel: string
  value: string | readonly string[] | undefined
  multiple: boolean
  onCreate: ((name: string) => void | Promise<void>) | undefined
}

function categoryTypeFromValue(
  categories: readonly FinanceCategory[],
  value: string | readonly string[] | undefined
): FinanceCategoryType | null {
  if (value === undefined) {
    return null
  }
  const ids = typeof value === "string" ? [value] : value
  for (const id of ids) {
    const category = categories.find((item) => item.id === id)
    if (category) {
      return category.type
    }
  }
  return null
}

function resolveCategoryType({
  categoryType,
  activeType,
  initialCategoryType,
  categories,
  value,
}: {
  categoryType: FinanceCategoryType | undefined
  activeType: FinanceCategoryType | null
  initialCategoryType: FinanceCategoryType | undefined
  categories: readonly FinanceCategory[]
  value: string | readonly string[] | undefined
}): FinanceCategoryType {
  return (
    categoryType ??
    activeType ??
    initialCategoryType ??
    categoryTypeFromValue(categories, value) ??
    "EXPENSE"
  )
}

export function useCategoryPickerSheetState({
  open,
  categories,
  categoryType,
  initialCategoryType,
  onlyParents,
  excludeIds,
  noneLabel,
  value,
  multiple,
  onCreate,
}: CategoryPickerSheetStateInput) {
  const [search, setSearch] = useState("")
  const [manualOpen, setManualOpen] = useState<Record<string, boolean>>({})
  const [activeType, setActiveType] = useState<FinanceCategoryType | null>(null)
  const showTypeTabs = categoryType === undefined
  const resolvedType = resolveCategoryType({
    categoryType,
    activeType,
    initialCategoryType,
    categories,
    value,
  })
  const typedCategories = useMemo(
    () => filterCategoriesByType(categories, resolvedType),
    [categories, resolvedType]
  )
  const groups = useMemo(() => {
    const excluded = new Set(excludeIds)
    const typed = typedCategories.filter((item) => !excluded.has(item.id))
    const pool = onlyParents
      ? typed.filter((item) => item.parentId == null)
      : typed
    return groupCategoriesByParent(sortCategoriesNewestFirst(pool))
  }, [typedCategories, onlyParents, excludeIds])
  const hits = useMemo(
    () => searchCategoryGroups(groups, search),
    [groups, search]
  )
  const searching = foldSearchText(search).length > 0
  const typedName = search.trim()
  const exactMatch =
    typedName.length > 0 &&
    typedCategories.some(
      (item) => foldSearchText(item.name) === foldSearchText(typedName)
    )
  const canCreate = Boolean(onCreate) && typedName.length > 0 && !exactMatch
  const showNone =
    !searching || foldSearchText(noneLabel).includes(foldSearchText(search))
  const selectedIds =
    multiple && value !== undefined && typeof value !== "string"
      ? [...value]
      : []
  const selected = new Set(selectedIds)

  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearch("")
      setManualOpen({})
      setActiveType(null)
    }
  }, [open])

  function changeType(next: FinanceCategoryType) {
    setActiveType(next)
    setManualOpen({})
  }

  return {
    search,
    setSearch,
    manualOpen,
    setManualOpen,
    changeType,
    showTypeTabs,
    resolvedType,
    groups,
    hits,
    searching,
    typedName,
    canCreate,
    showNone,
    selectedIds,
    selected,
  }
}
