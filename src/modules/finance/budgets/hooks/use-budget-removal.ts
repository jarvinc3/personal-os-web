"use client"

import { budgetDisplayTitle } from "@/src/modules/finance/budgets/lib/budget-title"
import {
  BUDGET_LIST_QUERY_KEYS,
  budgetDetailQueryKey,
  budgetTransactionsQueryKey,
} from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import {
  useDeleteBudget,
  useRestoreBudget,
} from "@/src/modules/finance/shared/hooks/planning/use-budgets"
import type { FinanceBudget } from "@/src/modules/finance/shared/types/entities.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"

type BudgetRemovalOptions = {
  budget?: FinanceBudget | null
  /** La fila vive en la lista: al eliminar, la pantalla sigue. */
  stayOnPage?: boolean
}

export function useBudgetRemoval({
  budget = null,
  stayOnPage = false,
}: BudgetRemovalOptions = {}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const deleteBudget = useDeleteBudget()
  const restoreBudget = useRestoreBudget()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<FinanceBudget | null>(null)
  const deleting = deleteTarget ?? budget

  async function onDelete() {
    if (!deleting) {
      return
    }
    try {
      const removedId = deleting.id
      await deleteBudget.mutateAsync(removedId)
      setDeleteOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: stayOnPage ? () => {} : (href) => router.replace(href),
        detailKeys: [
          budgetDetailQueryKey(removedId),
          budgetTransactionsQueryKey(removedId),
        ],
        listKeys: BUDGET_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financePlanning,
      })
      showUndoToast("Presupuesto eliminado", () =>
        restoreBudget.mutate(removedId, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return {
    deleteDialog: {
      budgetTitle: deleting ? budgetDisplayTitle(deleting) : "Presupuesto",
      open: deleteOpen,
      onOpenChange: setDeleteOpen,
      isDeleting: deleteBudget.isPending,
      onConfirm: () => void onDelete(),
    },
    busy: deleteBudget.isPending,
    requestDelete(target?: FinanceBudget) {
      if (target) {
        setDeleteTarget(target)
      }
      setDeleteOpen(true)
    },
  }
}
