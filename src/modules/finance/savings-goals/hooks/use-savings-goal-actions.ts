"use client"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import {
  SAVINGS_GOAL_LIST_QUERY_KEYS,
  savingsGoalContributionsQueryKey,
} from "@/src/modules/finance/shared/lib/delete-query-keys"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/finance-error"
import {
  useDeleteSavingsGoal,
  useDeleteSavingsGoalContribution,
  useRestoreSavingsGoal,
} from "@/src/modules/finance/shared/hooks/use-savings-goals"
import type {
  FinanceSavingsGoal,
  FinanceSavingsGoalContribution,
} from "@/src/modules/finance/shared/types/entities"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { appToast } from "@/src/shared/lib/app-toast"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"

type SavingsGoalActionsOptions = {
  goal: FinanceSavingsGoal | null
  contributions: readonly FinanceSavingsGoalContribution[]
  closeOptions: () => void
}

/** Deleting the goal or one of its contributions, with their confirmations. */
export function useSavingsGoalActions({
  goal,
  contributions,
  closeOptions,
}: SavingsGoalActionsOptions) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const deleteGoal = useDeleteSavingsGoal()
  const restoreGoal = useRestoreSavingsGoal()
  const deleteContribution = useDeleteSavingsGoalContribution()
  const contributionMenu = useSheetParam(FINANCE_SHEET_KEYS.contributionOptions)
  const [goalDeleteOpen, setGoalDeleteOpen] = useState(false)
  const [pendingContributionId, setPendingContributionId] = useState<
    string | null
  >(null)
  const pendingContribution =
    contributions.find((item) => item.id === pendingContributionId) ?? null

  async function onDeleteGoal() {
    if (!goal) {
      return
    }
    try {
      const deletedGoalId = goal.id
      await deleteGoal.mutateAsync(deletedGoalId)
      setGoalDeleteOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [savingsGoalContributionsQueryKey(deletedGoalId)],
        listKeys: SAVINGS_GOAL_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financePlanning,
      })
      showUndoToast("Meta eliminada", () =>
        restoreGoal.mutate(deletedGoalId, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onDeleteContribution() {
    if (!goal || !pendingContributionId) {
      return
    }
    try {
      await deleteContribution.mutateAsync({
        goalId: goal.id,
        contributionId: pendingContributionId,
      })
      appToast.success({ text1: "Aporte borrado" })
      setPendingContributionId(null)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  const deleteDialog: RecordRemovalDialog = {
    open: goalDeleteOpen,
    onOpenChange: setGoalDeleteOpen,
    pending: deleteGoal.isPending,
    onConfirm: onDeleteGoal,
  }

  return {
    dialogs: { name: goal?.name ?? "", deleteDialog },
    openGoalDelete: () => setGoalDeleteOpen(true),
    contributionMenu: {
      open: contributionMenu.open,
      sheetId: contributionMenu.sheetId,
      onOpenChange: contributionMenu.setOpen,
      onSelect: (contributionId: string) => {
        setPendingContributionId(contributionId)
        contributionMenu.setOpen(false)
      },
    },
    contributionDelete: {
      open: pendingContributionId !== null,
      onOpenChange: (open: boolean) => {
        if (!open && !deleteContribution.isPending) {
          setPendingContributionId(null)
        }
      },
      pending: deleteContribution.isPending,
      onConfirm: onDeleteContribution,
      contribution: pendingContribution,
    },
    closeOptions,
    deletePending: deleteGoal.isPending,
  }
}

export type SavingsGoalActions = ReturnType<typeof useSavingsGoalActions>
