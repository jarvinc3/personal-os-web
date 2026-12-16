"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

import { buildMerchantDetailOptions } from "@/src/modules/finance/merchants/components/merchant-detail-options"
import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import { useRecordDeletion } from "@/src/modules/finance/shared/hooks/deletion/use-record-deletion"
import {
  useDeleteMerchant,
  useRestoreMerchant,
} from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
import { FINANCE_TRANSACTION_LIST_QUERY_KEYS } from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import {
  FINANCE_MERCHANTS_QUERY_KEY,
  FINANCE_RECURRING_QUERY_KEY,
} from "@/src/modules/finance/shared/types/api.types"
import type { FinanceMerchant } from "@/src/modules/finance/shared/types/entities.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"

type MerchantListActionsOptions = {
  onEdit: (merchant: FinanceMerchant) => void
}

export type MerchantListActions = {
  optionsFor: (merchant: FinanceMerchant) => RecordOption[]
  name: string
  deleteDialog: RecordRemovalDialog
  permanentDeleteDialog: RecordRemovalDialog
}

function invalidateMerchantLists(
  queryClient: ReturnType<typeof useQueryClient>,
  merchantId: string
) {
  queryClient.removeQueries({
    queryKey: [...FINANCE_MERCHANTS_QUERY_KEY, "detail", merchantId],
  })
  queryClient.removeQueries({
    queryKey: [...FINANCE_MERCHANTS_QUERY_KEY, "duplicates", merchantId],
  })
  void queryClient.invalidateQueries({
    queryKey: FINANCE_MERCHANTS_QUERY_KEY,
  })
  for (const listQuery of FINANCE_TRANSACTION_LIST_QUERY_KEYS) {
    void queryClient.invalidateQueries(listQuery)
  }
  void queryClient.invalidateQueries({ queryKey: FINANCE_RECURRING_QUERY_KEY })
}

export function useMerchantListActions({
  onEdit,
}: MerchantListActionsOptions): MerchantListActions {
  const queryClient = useQueryClient()
  const deleteMerchant = useDeleteMerchant()
  const restoreMerchant = useRestoreMerchant()
  const [deleteTarget, setDeleteTarget] = useState<FinanceMerchant | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const deletion = useRecordDeletion({
    closeDeleteDialog: () => setDeleteOpen(false),
    deleteRecord: async (permanent) => {
      if (!deleteTarget) {
        throw new Error("No hay comercio que eliminar")
      }
      await deleteMerchant.mutateAsync({ id: deleteTarget.id, permanent })
      return deleteTarget
    },
    onDeleted: (deleted, permanent) => {
      setDeleteOpen(false)
      setDeleteTarget(null)
      invalidateMerchantLists(queryClient, deleted.id)
      if (permanent) {
        appToast.success({ text1: "Comercio eliminado" })
        return
      }
      showUndoToast("Comercio borrado", () =>
        restoreMerchant.mutate(deleted.id, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    },
    onError: (error) => appToast.error({ text1: financeErrorMessage(error) }),
  })

  function optionsFor(merchant: FinanceMerchant): RecordOption[] {
    return buildMerchantDetailOptions({
      busy: deleteMerchant.isPending,
      actions: {
        onEdit: () => onEdit(merchant),
        onDelete: () => {
          setDeleteTarget(merchant)
          setDeleteOpen(true)
        },
      },
    })
  }

  return {
    optionsFor,
    name: deleteTarget?.name ?? "",
    deleteDialog: {
      open: deleteOpen,
      onOpenChange: (open) => {
        if (!open && !deleteMerchant.isPending) {
          setDeleteOpen(false)
          setDeleteTarget(null)
        }
      },
      pending: deleteMerchant.isPending,
      onConfirm: deletion.confirmDelete,
    },
    permanentDeleteDialog: deletion.permanentDialog,
  }
}
