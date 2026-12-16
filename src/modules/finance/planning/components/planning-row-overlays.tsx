"use client"

import {
  LOAN_DELETE_DESCRIPTION,
  LoanPrepaymentSheet,
} from "@/src/modules/finance/loans"
import type { PlanningRowActionsState } from "@/src/modules/finance/planning/hooks/use-planning-row-actions"
import type { PlanningSheetParams } from "@/src/modules/finance/planning/hooks/use-planning-sheets"
import { RECEIVABLE_DELETE_DESCRIPTION } from "@/src/modules/finance/receivables"
import {
  SAVINGS_GOAL_DELETE_DESCRIPTION,
  SavingsGoalContributionSheet,
} from "@/src/modules/finance/savings-goals"
import { RecordRemovalDialogs } from "@/src/modules/finance/shared/components/record-removal-dialogs"

type PlanningRowOverlaysProps = {
  sheets: PlanningSheetParams
  rowActions: PlanningRowActionsState
}

export function PlanningRowOverlays({
  sheets,
  rowActions,
}: PlanningRowOverlaysProps) {
  const contributionGoal = sheets.contributionGoal
  const withdrawalGoal = sheets.withdrawalGoal
  const prepaymentLoan = sheets.prepaymentLoan

  return (
    <>
      {contributionGoal ? (
        <SavingsGoalContributionSheet
          open={sheets.openContributionSheet}
          onOpenChange={sheets.setOpenContributionSheet}
          goalId={contributionGoal.id}
          goalName={contributionGoal.name}
          currency={contributionGoal.currency}
          targetAmount={contributionGoal.targetAmount}
          currentAmount={contributionGoal.currentAmount}
          targetDate={contributionGoal.targetDate}
          goalAccountId={contributionGoal.accountId}
        />
      ) : null}

      {withdrawalGoal ? (
        <SavingsGoalContributionSheet
          open={sheets.openWithdrawalSheet}
          onOpenChange={sheets.setOpenWithdrawalSheet}
          goalId={withdrawalGoal.id}
          goalName={withdrawalGoal.name}
          currency={withdrawalGoal.currency}
          targetAmount={withdrawalGoal.targetAmount}
          currentAmount={withdrawalGoal.currentAmount}
          targetDate={withdrawalGoal.targetDate}
          goalAccountId={withdrawalGoal.accountId}
          mode="WITHDRAWAL"
        />
      ) : null}

      {prepaymentLoan ? (
        <LoanPrepaymentSheet
          open={sheets.openLoanPrepayment}
          onOpenChange={sheets.setOpenLoanPrepayment}
          loanId={prepaymentLoan.id}
          lenderName={prepaymentLoan.lenderName}
          currency={prepaymentLoan.currency}
          penaltyPct={prepaymentLoan.prepaymentPenaltyPct}
          loanAccountId={prepaymentLoan.accountId}
          currentInstallments={prepaymentLoan.totalInstallments}
        />
      ) : null}

      <RecordRemovalDialogs
        {...rowActions.goalDialogs}
        deleteDescription={SAVINGS_GOAL_DELETE_DESCRIPTION}
      />
      <RecordRemovalDialogs
        {...rowActions.receivableDialogs}
        deleteDescription={RECEIVABLE_DELETE_DESCRIPTION}
      />
      <RecordRemovalDialogs
        {...rowActions.loanDialogs}
        deleteDescription={LOAN_DELETE_DESCRIPTION}
      />
    </>
  )
}
