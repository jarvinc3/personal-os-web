"use client"

import { financeErrorMessage } from "@/src/modules/finance/shared/lib/finance-error"
import {
  FINANCE_POSITION_LIST_QUERY_KEYS,
  instrumentHistoryQueryKey,
} from "@/src/modules/finance/shared/lib/delete-query-keys"
import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
import {
  useArchiveAccount,
  useDeleteAccount,
  useRestoreAccount,
  useUnarchiveAccount,
} from "@/src/modules/finance/shared/hooks/use-accounts"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/app-toast"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"

type AccountRemovalOptions = {
  account: FinanceAccount | null
  closeOptions: () => void
}

/** Archiving and deleting an account, with their confirmation state. */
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

  async function onDelete() {
    if (!account) {
      return
    }
    try {
      const deletedAccountId = account.id
      await deleteAccount.mutateAsync(deletedAccountId)
      setDeleteOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [
          instrumentHistoryQueryKey({
            kind: "account",
            id: deletedAccountId,
          }),
        ],
        listKeys: FINANCE_POSITION_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financeProducts,
      })
      showUndoToast("Cuenta borrada", () =>
        restoreAccount.mutate(deletedAccountId, {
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
    onConfirm: onDelete,
  }
  const archiveDialog: RecordRemovalDialog = {
    open: archiveOpen,
    onOpenChange: setArchiveOpen,
    pending: archiveAccount.isPending,
    onConfirm: onArchive,
  }

  return {
    dialogs: { name: account?.name ?? "", deleteDialog, archiveDialog },
    busy: archiveAccount.isPending || deleteAccount.isPending,
    openDelete: () => setDeleteOpen(true),
    openArchive: () => setArchiveOpen(true),
  }
}
