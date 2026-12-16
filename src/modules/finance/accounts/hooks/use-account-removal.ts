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

export const ACCOUNT_DELETE_DESCRIPTION =
  "Se eliminan sus movimientos, tarjetas débito y saldos. No se puede deshacer."

type AccountRemovalOptions = {
  account?: FinanceAccount | null
  closeOptions?: () => void
  /** La fila vive en una lista: al archivar o borrar, la pantalla sigue. */
  stayOnPage?: boolean
}

export function useAccountRemoval({
  account = null,
  closeOptions,
  stayOnPage = false,
}: AccountRemovalOptions = {}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const archiveAccount = useArchiveAccount()
  const deleteAccount = useDeleteAccount()
  const restoreAccount = useRestoreAccount()
  const unarchiveAccount = useUnarchiveAccount()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [archiveOpen, setArchiveOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<FinanceAccount | null>(null)
  const [archiveTarget, setArchiveTarget] = useState<FinanceAccount | null>(
    null
  )
  const deleting = deleteTarget ?? account
  const active = deleteTarget ?? archiveTarget ?? account
  const deletion = useRecordDeletion({
    closeDeleteDialog: () => setDeleteOpen(false),
    deleteRecord: async (permanent) => {
      if (!deleting) {
        throw new Error("No hay cuenta que eliminar")
      }
      await deleteAccount.mutateAsync({ id: deleting.id, permanent })
      return deleting
    },
    onDeleted: async (deletedAccount, permanent) => {
      await afterEntityDeleted({
        queryClient,
        replace: stayOnPage ? () => {} : (href) => router.replace(href),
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

  async function archive(target: FinanceAccount | null) {
    if (!target) {
      return
    }
    try {
      const accountId = target.id
      await archiveAccount.mutateAsync(accountId)
      closeOptions?.()
      if (!stayOnPage) {
        router.push(APP_ROUTES.app.financeProducts)
      }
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
    onConfirm: () => void archive(archiveTarget ?? deleteTarget ?? account),
  }

  return {
    dialogs: {
      name: active?.name ?? "",
      deleteDialog,
      archiveDialog,
      permanentDeleteDialog: deletion.permanentDialog,
    },
    busy: archiveAccount.isPending || deleteAccount.isPending,
    requestDelete(target?: FinanceAccount) {
      if (target) {
        setDeleteTarget(target)
      }
      setDeleteOpen(true)
    },
    requestArchive(target?: FinanceAccount) {
      if (target) {
        setArchiveTarget(target)
      }
      setArchiveOpen(true)
    },
    /** La acción reversible se ejecuta y ofrece Deshacer, sin confirmación. */
    archiveNow(target?: FinanceAccount) {
      return archive(target ?? archiveTarget ?? account)
    },
  }
}
