"use client"

import { useMemo, useState } from "react"

import { mergeMovedIds } from "@/src/modules/finance/catalog/lib/category-order"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useSheetListEntity } from "@/src/modules/finance/shared/hooks/forms/use-sheet-entity"
import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import { buildCategoryOptions } from "@/src/modules/finance/catalog/components/categories/category-options"
import { useCategoryListDeletion } from "@/src/modules/finance/catalog/hooks/use-category-list-deletion"
import { useCategoryUnlink } from "@/src/modules/finance/catalog/hooks/use-category-unlink"
import {
  applyLocalCategoryOrder,
  filterCategoriesByType,
  groupCategoriesByParent,
  sortCategoriesNewestFirst,
} from "@/src/modules/finance/shared/lib/catalog/category-tree"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type {
  FinanceCategory,
  FinanceCategoryType,
} from "@/src/modules/finance/shared/types/entities.types"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { useTabsBehavior } from "@/src/shared/hooks/use-tabs-behavior"

export function useCategoriesList(enabled: boolean) {
  const [listType, setListType] = useState<FinanceCategoryType>("EXPENSE")
  const tabsBehavior = useTabsBehavior({
    value: listType,
    onValueChange: (next) => {
      if (next === "EXPENSE" || next === "INCOME") {
        setListType(next)
      }
    },
  })
  const [orderIds, setOrderIds] = useState<string[]>([])
  const categoriesQuery = useCategories(enabled)
  const { unlinkingId, unlink } = useCategoryUnlink()
  const deletion = useCategoryListDeletion()
  const categories = categoriesQuery.data ?? []
  const filtered = useMemo(
    () =>
      sortCategoriesNewestFirst(
        filterCategoriesByType(categoriesQuery.data ?? [], listType)
      ),
    [categoriesQuery.data, listType]
  )
  const groups = useMemo(() => {
    const grouped = groupCategoriesByParent(filtered).map((group) => ({
      ...group,
      id: group.category.id,
    }))
    return applyLocalCategoryOrder(grouped, orderIds)
  }, [filtered, orderIds])
  const rootIds = groups.map((group) => group.category.id)
  const {
    open: openCategorySheet,
    sheetId: categorySheetId,
    setOpen: setOpenCategorySheet,
  } = useSheetParam(FINANCE_SHEET_KEYS.category)
  const editing = useSheetListEntity(
    openCategorySheet,
    categorySheetId,
    categoriesQuery.data,
    categoriesQuery.isPending,
    setOpenCategorySheet
  )

  function moveRoots(next: string[]): void {
    setOrderIds((current) => mergeMovedIds(current, next, new Set(rootIds)))
  }

  function moveChildren(
    children: readonly FinanceCategory[],
    next: string[]
  ): void {
    setOrderIds((current) =>
      mergeMovedIds(current, next, new Set(children.map((child) => child.id)))
    )
  }

  function onEdit(category: FinanceCategory): void {
    setOpenCategorySheet(true, category.id)
  }

  function onUnlink(category: FinanceCategory): void {
    void unlink(category)
  }

  function optionsFor(category: FinanceCategory): RecordOption[] {
    return buildCategoryOptions({
      category,
      busy: unlinkingId === category.id || deletion.isDeleting,
      actions: {
        onEdit: () => onEdit(category),
        onUnlink: () => void onUnlink(category),
        onDelete: () => deletion.requestDelete(category),
      },
    })
  }

  return {
    listType,
    tabsBehavior,
    groups,
    rootIds,
    orderIds,
    categories,
    query: categoriesQuery,
    errorMessage: categoriesQuery.error
      ? financeErrorMessage(categoriesQuery.error)
      : null,
    unlinkingId,
    sheet: {
      open: openCategorySheet,
      sheetId: categorySheetId,
      setOpen: setOpenCategorySheet,
      editing,
    },
    moveRoots,
    moveChildren,
    onEdit,
    onUnlink,
    optionsFor,
    deleteDialog: deletion.deleteDialog,
    permanentDeleteDialog: deletion.permanentDeleteDialog,
    deleteName: deletion.deleteName,
  }
}
