"use client"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useSheetListEntity } from "@/src/modules/finance/shared/hooks/forms/use-sheet-entity"
import type {
  FinanceReceivable,
  FinanceSavingsGoal,
} from "@/src/modules/finance/shared/types/entities.types"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

type PlanningSheetsInput = {
  savingsData: FinanceSavingsGoal[] | undefined
  savingsPending: boolean
  receivablesData: FinanceReceivable[] | undefined
  receivablesPending: boolean
}

export function usePlanningSheets({
  savingsData,
  savingsPending,
  receivablesData,
  receivablesPending,
}: PlanningSheetsInput) {
  const {
    open: openSavingsSheet,
    sheetId: savingsSheetId,
    setOpen: setOpenSavingsSheet,
  } = useSheetParam(FINANCE_SHEET_KEYS.savings)
  const {
    open: openReceivableSheet,
    sheetId: receivableSheetId,
    setOpen: setOpenReceivableSheet,
  } = useSheetParam(FINANCE_SHEET_KEYS.receivable)
  const { open: openShareSheet, setOpen: setOpenShareSheet } = useSheetParam(
    FINANCE_SHEET_KEYS.receivableShare
  )
  const { setOpen: setOpenBudgetSheet } = useSheetParam(
    FINANCE_SHEET_KEYS.budget
  )

  const editingGoal = useSheetListEntity(
    openSavingsSheet,
    savingsSheetId,
    savingsData,
    savingsPending,
    setOpenSavingsSheet
  )
  const editingReceivable = useSheetListEntity(
    openReceivableSheet,
    receivableSheetId,
    receivablesData,
    receivablesPending,
    setOpenReceivableSheet
  )

  return {
    openSavingsSheet,
    savingsSheetId,
    setOpenSavingsSheet,
    openReceivableSheet,
    receivableSheetId,
    setOpenReceivableSheet,
    openShareSheet,
    setOpenShareSheet,
    setOpenBudgetSheet,
    editingGoal,
    editingReceivable,
  }
}
