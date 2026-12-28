"use client"

import { useRouter } from "next/navigation"

import {
  buildLoanDetailOptions,
  useLoanRemoval,
} from "@/src/modules/finance/loans"
import type { PlanningSheetParams } from "@/src/modules/finance/planning/hooks/use-planning-sheets"
import {
  buildReceivableDetailOptions,
  useReceivableActions,
} from "@/src/modules/finance/receivables"
import {
  buildSavingsGoalDetailOptions,
  useSavingsGoalActions,
} from "@/src/modules/finance/savings-goals"
import type {
  FinanceLoan,
  FinanceReceivable,
  FinanceSavingsGoal,
} from "@/src/modules/finance/shared/types/entities.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

type PlanningRowActionsInput = {
  sheets: PlanningSheetParams
}

export function usePlanningRowActions({ sheets }: PlanningRowActionsInput) {
  const router = useRouter()
  const goalActions = useSavingsGoalActions({ stayOnPage: true })
  const receivableActions = useReceivableActions({ stayOnPage: true })
  const loanRemoval = useLoanRemoval({ stayOnPage: true })

  function goalOptions(goal: FinanceSavingsGoal) {
    return buildSavingsGoalDetailOptions({
      busy: goalActions.deletePending,
      mode: goal.mode,
      actions: {
        onAddContribution: () => sheets.setOpenContributionSheet(true, goal.id),
        onWithdraw: () => sheets.setOpenWithdrawalSheet(true, goal.id),
        onEdit: () => sheets.setOpenSavingsSheet(true, goal.id),
        onDelete: () => goalActions.requestGoalDelete(goal),
      },
    })
  }

  function receivableOptions(receivable: FinanceReceivable) {
    return buildReceivableDetailOptions({
      receivable,
      cancelPending: receivableActions.cancelPending,
      writeOffPending: receivableActions.writeOffPending,
      deletePending: receivableActions.deletePending,
      actions: {
        onEdit: () => sheets.setOpenReceivableSheet(true, receivable.id),
        onCancel: () => receivableActions.onCancel(receivable),
        onWriteOff: () => receivableActions.onWriteOff(receivable),
        onDelete: () => receivableActions.requestDelete(receivable),
      },
    })
  }

  function loanOptions(loan: FinanceLoan) {
    return buildLoanDetailOptions({
      busy: loanRemoval.busy,
      isActive: loan.isActive,
      actions: {
        onPrepay: () => sheets.setOpenLoanPrepayment(true, loan.id),
        onEdit: () => router.push(APP_ROUTES.app.financeLoanEdit(loan.id)),
        onArchive: () => void loanRemoval.archiveNow(loan),
        onDelete: () => loanRemoval.requestDelete(loan),
      },
    })
  }

  return {
    goalOptions,
    receivableOptions,
    loanOptions,
    goalDialogs: goalActions.dialogs,
    receivableDialogs: receivableActions.dialogs,
    loanDialogs: loanRemoval.dialogs,
  }
}

export type PlanningRowActionsState = ReturnType<typeof usePlanningRowActions>
