"use client"

import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { useRecordDeletion } from "@/src/modules/finance/shared/hooks/deletion/use-record-deletion"
import {
  FINANCE_POSITION_LIST_QUERY_KEYS,
  instrumentHistoryQueryKey,
} from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"
import {
  useArchiveAccount,
  useDeleteAccount,
  useRestoreAccount,
  useUnarchiveAccount,
} from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"

type AccountRemovalOptions = {
  account: FinanceAccount | null
  closeOptions: () => void
}

export function useAccountRemoval({
  account,
  closeOptions,
}: AccountRemovalOptions) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const archiveAccount = useArchiveAccount()
  const deleteAccount = useDeleteAccount()
  const restoreAccount = useRestoreAccount()
  const unarchiveAccount = useUnarchiveAccount()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [archiveOpen, setArchiveOpen] = useState(false)
  const deletion = useRecordDeletion({
    closeDeleteDialog: () => setDeleteOpen(false),
    deleteRecord: async (permanent) => {
      if (!account) {
        throw new Error("No hay cuenta que eliminar")
      }
      await deleteAccount.mutateAsync({ id: account.id, permanent })
      return account
    },
    onDeleted: async (deletedAccount, permanent) => {
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [
          instrumentHistoryQueryKey({ kind: "account", id: deletedAccount.id }),
        ],
        listKeys: FINANCE_POSITION_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financeProducts,
      })
      if (permanent) {
        appToast.success({ text1: "Cuenta eliminada" })
        return
      }
      showUndoToast("Cuenta borrada", () =>
        restoreAccount.mutate(deletedAccount.id, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    },
    onError: (error) => appToast.error({ text1: financeErrorMessage(error) }),
  })

  async function onArchive() {
    if (!account) {
      return
    }
    try {
      const accountId = account.id
      await archiveAccount.mutateAsync(accountId)
      closeOptions()
      router.push(APP_ROUTES.app.financeProducts)
      showUndoToast("Cuenta archivada", () =>
        unarchiveAccount.mutate(accountId, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  const deleteDialog: RecordRemovalDialog = {
    open: deleteOpen,
    onOpenChange: setDeleteOpen,
    pending: deleteAccount.isPending,
    onConfirm: deletion.confirmDelete,
  }
  const archiveDialog: RecordRemovalDialog = {
    open: archiveOpen,
    onOpenChange: setArchiveOpen,
    pending: archiveAccount.isPending,
    onConfirm: onArchive,
  }

  return {
    dialogs: {
      name: account?.name ?? "",
      deleteDialog,
      archiveDialog,
      permanentDeleteDialog: deletion.permanentDialog,
    },
    busy: archiveAccount.isPending || deleteAccount.isPending,
    requestDelete() {
      setDeleteOpen(true)
    },
    requestArchive() {
      setArchiveOpen(true)
    },
  }
}
