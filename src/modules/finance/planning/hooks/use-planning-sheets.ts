"use client"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useSheetListEntity } from "@/src/modules/finance/shared/hooks/forms/use-sheet-entity"
import type {
  FinanceLoan,
  FinanceReceivable,
  FinanceSavingsGoal,
} from "@/src/modules/finance/shared/types/entities.types"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

type PlanningSheetsInput = {
  savingsData: FinanceSavingsGoal[] | undefined
  savingsPending: boolean
  receivablesData: FinanceReceivable[] | undefined
  receivablesPending: boolean
  loansData: FinanceLoan[] | undefined
  loansPending: boolean
}

export function usePlanningSheets({
  savingsData,
  savingsPending,
  receivablesData,
  receivablesPending,
  loansData,
  loansPending,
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
  const {
    open: openContributionSheet,
    sheetId: contributionSheetId,
    setOpen: setOpenContributionSheet,
  } = useSheetParam(FINANCE_SHEET_KEYS.savingsContribution)
  const {
    open: openWithdrawalSheet,
    sheetId: withdrawalSheetId,
    setOpen: setOpenWithdrawalSheet,
  } = useSheetParam(FINANCE_SHEET_KEYS.savingsWithdrawal)
  const {
    open: openLoanPrepayment,
    sheetId: loanPrepaymentId,
    setOpen: setOpenLoanPrepayment,
  } = useSheetParam(FINANCE_SHEET_KEYS.loanPrepayment)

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
  const contributionGoal = useSheetListEntity(
    openContributionSheet,
    contributionSheetId,
    savingsData,
    savingsPending,
    setOpenContributionSheet,
    true
  )
  const withdrawalGoal = useSheetListEntity(
    openWithdrawalSheet,
    withdrawalSheetId,
    savingsData,
    savingsPending,
    setOpenWithdrawalSheet,
    true
  )
  const prepaymentLoan = useSheetListEntity(
    openLoanPrepayment,
    loanPrepaymentId,
    loansData,
    loansPending,
    setOpenLoanPrepayment,
    true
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
    openContributionSheet,
    contributionSheetId,
    setOpenContributionSheet,
    openWithdrawalSheet,
    withdrawalSheetId,
    setOpenWithdrawalSheet,
    openLoanPrepayment,
    loanPrepaymentId,
    setOpenLoanPrepayment,
    editingGoal,
    editingReceivable,
    contributionGoal,
    withdrawalGoal,
    prepaymentLoan,
  }
}

export type PlanningSheetParams = ReturnType<typeof usePlanningSheets>
