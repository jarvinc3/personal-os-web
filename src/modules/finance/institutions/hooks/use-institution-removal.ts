"use client"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { useRecordDeletion } from "@/src/modules/finance/shared/hooks/deletion/use-record-deletion"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"
import {
  useArchiveInstitution,
  useDeleteInstitution,
  useRestoreInstitution,
  useUnarchiveInstitution,
} from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { INSTITUTION_LIST_QUERY_KEYS } from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"

export const INSTITUTION_DELETE_DESCRIPTION =
  "Se eliminan cuentas, tarjetas, correos ligados y préstamos. No se puede deshacer."

type InstitutionRemovalOptions = {
  institution?: FinanceInstitution | null
  closeOptions?: () => void
  /** La fila vive en una lista: al archivar o borrar, la pantalla sigue. */
  stayOnPage?: boolean
}

export function useInstitutionRemoval({
  institution = null,
  closeOptions,
  stayOnPage = false,
}: InstitutionRemovalOptions = {}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const archiveInstitution = useArchiveInstitution()
  const deleteInstitution = useDeleteInstitution()
  const restoreInstitution = useRestoreInstitution()
  const unarchiveInstitution = useUnarchiveInstitution()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [archiveOpen, setArchiveOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<FinanceInstitution | null>(
    null
  )
  const [archiveTarget, setArchiveTarget] = useState<FinanceInstitution | null>(
    null
  )
  const deleting = deleteTarget ?? institution
  const active = deleteTarget ?? archiveTarget ?? institution
  const deletion = useRecordDeletion({
    closeDeleteDialog: () => setDeleteOpen(false),
    deleteRecord: async (permanent) => {
      if (!deleting) {
        throw new Error("No hay institución que eliminar")
      }
      await deleteInstitution.mutateAsync({ id: deleting.id, permanent })
      return deleting
    },
    onDeleted: async (deletedInstitution, permanent) => {
      await afterEntityDeleted({
        queryClient,
        replace: stayOnPage ? () => {} : (href) => router.replace(href),
        detailKeys: [],
        listKeys: INSTITUTION_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financeProducts,
      })
      if (permanent) {
        appToast.success({ text1: "Institución eliminada" })
        return
      }
      showUndoToast("Institución eliminada", () =>
        restoreInstitution.mutate(deletedInstitution.id, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    },
    onError: (error) => appToast.error({ text1: financeErrorMessage(error) }),
  })

  async function archive(target: FinanceInstitution | null) {
    if (!target) {
      return
    }
    try {
      const institutionId = target.id
      await archiveInstitution.mutateAsync(institutionId)
      closeOptions?.()
      if (!stayOnPage) {
        router.push(APP_ROUTES.app.financeProducts)
      }
      showUndoToast("Institución archivada", () =>
        unarchiveInstitution.mutate(institutionId, {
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
    pending: deleteInstitution.isPending,
    onConfirm: deletion.confirmDelete,
  }
  const archiveDialog: RecordRemovalDialog = {
    open: archiveOpen,
    onOpenChange: setArchiveOpen,
    pending: archiveInstitution.isPending,
    onConfirm: () => void archive(archiveTarget ?? deleteTarget ?? institution),
  }

  return {
    dialogs: {
      name: active?.name ?? "",
      deleteDialog,
      archiveDialog,
      permanentDeleteDialog: deletion.permanentDialog,
    },
    busy: archiveInstitution.isPending || deleteInstitution.isPending,
    requestDelete(target?: FinanceInstitution) {
      if (target) {
        setDeleteTarget(target)
      }
      setDeleteOpen(true)
    },
    requestArchive(target?: FinanceInstitution) {
      if (target) {
        setArchiveTarget(target)
      }
      setArchiveOpen(true)
    },
    /** La acción reversible se ejecuta y ofrece Deshacer, sin confirmación. */
    archiveNow(target?: FinanceInstitution) {
      return archive(target ?? archiveTarget ?? institution)
    },
  }
}
