"use client"

import { useQueryClient } from "@tanstack/react-query"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useSheetListEntity } from "@/src/modules/finance/shared/hooks/forms/use-sheet-entity"
import { prefetchFinanceCategories } from "@/src/modules/finance/shared/lib/query/finance-prefetch"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

export function useProductsSheets(
  categories: FinanceCategory[] | undefined,
  categoriesPending: boolean
) {
  const queryClient = useQueryClient()
  const categorySheet = useSheetParam(FINANCE_SHEET_KEYS.category)
  const merchantSheet = useSheetParam(FINANCE_SHEET_KEYS.merchantCreate)
  const editingCategory = useSheetListEntity(
    categorySheet.open,
    categorySheet.sheetId,
    categories,
    categoriesPending,
    categorySheet.setOpen
  )

  return {
    category: {
      open: categorySheet.open,
      setOpen: categorySheet.setOpen,
      editing: editingCategory,
      isLoading: Boolean(categorySheet.sheetId) && !editingCategory,
      create: () => {
        void prefetchFinanceCategories(queryClient)
        categorySheet.setOpen(true, null)
      },
    },
    merchant: {
      open: merchantSheet.open,
      setOpen: merchantSheet.setOpen,
    },
  }
}
