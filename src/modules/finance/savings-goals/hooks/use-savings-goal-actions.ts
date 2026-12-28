"use client"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { savingsGoalDeleteDescription } from "@/src/modules/finance/savings-goals/components/savings-goal-detail-options"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import {
  SAVINGS_GOAL_LIST_QUERY_KEYS,
  savingsGoalContributionsQueryKey,
} from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import {
  useDeleteSavingsGoal,
  useDeleteSavingsGoalContribution,
  useRestoreSavingsGoal,
} from "@/src/modules/finance/shared/hooks/planning/use-savings-goals"
import type {
  FinanceSavingsGoal,
  FinanceSavingsGoalContribution,
} from "@/src/modules/finance/shared/types/entities.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"

type SavingsGoalActionsOptions = {
  goal?: FinanceSavingsGoal | null
  contributions?: readonly FinanceSavingsGoalContribution[]
  closeOptions?: () => void
  /** La fila vive en la lista: al eliminar, la pantalla sigue. */
  stayOnPage?: boolean
}

export function useSavingsGoalActions({
  goal = null,
  contributions = [],
  closeOptions,
  stayOnPage = false,
}: SavingsGoalActionsOptions = {}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const deleteGoal = useDeleteSavingsGoal()
  const restoreGoal = useRestoreSavingsGoal()
  const deleteContribution = useDeleteSavingsGoalContribution()
  const contributionMenu = useSheetParam(FINANCE_SHEET_KEYS.contributionOptions)
  const [goalDeleteOpen, setGoalDeleteOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<FinanceSavingsGoal | null>(
    null
  )
  const [pendingContributionId, setPendingContributionId] = useState<
    string | null
  >(null)
  const deleting = deleteTarget ?? goal
  const pendingContribution =
    contributions.find((item) => item.id === pendingContributionId) ?? null

  async function onDeleteGoal() {
    if (!deleting) {
      return
    }
    try {
      const deletedGoalId = deleting.id
      await deleteGoal.mutateAsync(deletedGoalId)
      setGoalDeleteOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: stayOnPage ? () => {} : (href) => router.replace(href),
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
    onConfirm: () => void onDeleteGoal(),
  }

  return {
    dialogs: {
      name: deleting?.name ?? "",
      deleteDescription: savingsGoalDeleteDescription(deleting?.mode),
      deleteDialog,
    },
    requestGoalDelete(target?: FinanceSavingsGoal) {
      if (target) {
        setDeleteTarget(target)
      }
      setGoalDeleteOpen(true)
    },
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
