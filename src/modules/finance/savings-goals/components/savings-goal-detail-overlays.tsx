"use client"

import { SavingsGoalContributionDeleteDialog } from "@/src/modules/finance/savings-goals/components/savings-goal-contribution-delete-dialog"
import { SavingsGoalContributionSheet } from "@/src/modules/finance/savings-goals/components/savings-goal-contribution-sheet"
import { SavingsGoalSheet } from "@/src/modules/finance/savings-goals/components/savings-goal-sheet"
import type { SavingsGoalActions } from "@/src/modules/finance/savings-goals/hooks/use-savings-goal-actions"
import type { RecordRemovalDialogsProps } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { RecordRemovalDialogs } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type { FinanceSavingsGoal } from "@/src/modules/finance/shared/types/entities"
import type { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { BanknoteIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react"

type SavingsGoalSheetParams = {
  goal: ReturnType<typeof useSheetParam>
  contribution: ReturnType<typeof useSheetParam>
  withdrawal: ReturnType<typeof useSheetParam>
  options: ReturnType<typeof useSheetParam>
}

type SavingsGoalDetailOverlaysProps = {
  goal: FinanceSavingsGoal
  money: FinanceMoneyDisplay
  baseCurrency: string
  formPending: boolean
  sheets: SavingsGoalSheetParams
  actions: SavingsGoalActions
  dialogs: Omit<RecordRemovalDialogsProps, "deleteDescription">
}

const DELETE_GOAL_DESCRIPTION = "Se borran sus aportes. No se puede deshacer."

function buildGoalOptions({
  sheets,
  actions,
}: {
  sheets: SavingsGoalSheetParams
  actions: SavingsGoalActions
}): RecordOption[] {
  return [
    {
      id: "add-contribution",
      title: "Agregar aporte",
      icon: PlusIcon,
      onPress: () => {
        sheets.options.setOpen(false)
        sheets.contribution.setOpen(true)
      },
    },
    {
      id: "withdraw",
      title: "Retirar dinero",
      icon: BanknoteIcon,
      onPress: () => {
        sheets.options.setOpen(false)
        sheets.withdrawal.setOpen(true)
      },
    },
    {
      id: "edit",
      title: "Editar meta",
      icon: PencilIcon,
      onPress: () => {
        sheets.options.setOpen(false)
        sheets.goal.setOpen(true)
      },
    },
    {
      id: "delete",
      title: "Eliminar",
      icon: Trash2Icon,
      destructive: true,
      disabled: actions.deletePending,
      onPress: actions.openGoalDelete,
    },
  ]
}

/** Options, confirmations and sheets of the savings goal detail. */
export function SavingsGoalDetailOverlays({
  goal,
  money,
  baseCurrency,
  formPending,
  sheets,
  actions,
  dialogs,
}: SavingsGoalDetailOverlaysProps) {
  const contributionDelete = actions.contributionDelete

  return (
    <>
      <SavingsGoalContributionSheet
        open={sheets.contribution.open}
        onOpenChange={sheets.contribution.setOpen}
        goalId={goal.id}
        goalName={goal.name}
        currency={goal.currency}
        targetAmount={goal.targetAmount}
        currentAmount={goal.currentAmount}
        targetDate={goal.targetDate}
        goalAccountId={goal.accountId}
      />

      <SavingsGoalContributionSheet
        open={sheets.withdrawal.open}
        onOpenChange={sheets.withdrawal.setOpen}
        goalId={goal.id}
        goalName={goal.name}
        currency={goal.currency}
        targetAmount={goal.targetAmount}
        currentAmount={goal.currentAmount}
        targetDate={goal.targetDate}
        goalAccountId={goal.accountId}
        mode="WITHDRAWAL"
      />

      <SavingsGoalSheet
        open={sheets.goal.open}
        onOpenChange={sheets.goal.setOpen}
        goal={goal}
        defaultCurrency={baseCurrency}
        pending={formPending}
      />

      <RecordOptionsSheet
        open={sheets.options.open}
        onOpenChange={sheets.options.setOpen}
        description={goal.name}
        options={buildGoalOptions({ sheets, actions })}
      />

      <RecordOptionsSheet
        open={actions.contributionMenu.open}
        onOpenChange={actions.contributionMenu.onOpenChange}
        title="Aporte"
        options={[
          {
            id: "delete-contribution",
            title: "Eliminar aporte",
            icon: Trash2Icon,
            destructive: true,
            disabled: contributionDelete.pending,
            onPress: () => {
              if (actions.contributionMenu.sheetId) {
                actions.contributionMenu.onSelect(
                  actions.contributionMenu.sheetId
                )
              }
            },
          },
        ]}
      />

      <RecordRemovalDialogs
        {...dialogs}
        deleteDescription={DELETE_GOAL_DESCRIPTION}
      />

      <SavingsGoalContributionDeleteDialog
        money={money}
        contributionDelete={contributionDelete}
      />
    </>
  )
}
