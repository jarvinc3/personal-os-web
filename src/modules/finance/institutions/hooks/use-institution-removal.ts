"use client"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
import {
  useArchiveInstitution,
  useDeleteInstitution,
  useRestoreInstitution,
  useUnarchiveInstitution,
} from "@/src/modules/finance/shared/hooks/use-institutions"
import { INSTITUTION_LIST_QUERY_KEYS } from "@/src/modules/finance/shared/lib/delete-query-keys"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/finance-error"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/app-toast"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"

type InstitutionRemovalOptions = {
  institution: FinanceInstitution | null
  closeOptions: () => void
}

/** Archiving and deleting an institution, with their confirmation state. */
export function useInstitutionRemoval({
  institution,
  closeOptions,
}: InstitutionRemovalOptions) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const archiveInstitution = useArchiveInstitution()
  const deleteInstitution = useDeleteInstitution()
  const restoreInstitution = useRestoreInstitution()
  const unarchiveInstitution = useUnarchiveInstitution()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [archiveOpen, setArchiveOpen] = useState(false)

  async function onArchive() {
    if (!institution) {
      return
    }
    try {
      const institutionId = institution.id
      await archiveInstitution.mutateAsync(institutionId)
      closeOptions()
      router.push(APP_ROUTES.app.financeProducts)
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

  async function onDelete() {
    if (!institution) {
      return
    }
    try {
      const deletedInstitutionId = institution.id
      await deleteInstitution.mutateAsync(deletedInstitutionId)
      setDeleteOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [],
        listKeys: INSTITUTION_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financeProducts,
      })
      showUndoToast("Institución eliminada", () =>
        restoreInstitution.mutate(deletedInstitutionId, {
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
    onConfirm: onDelete,
  }
  const archiveDialog: RecordRemovalDialog = {
    open: archiveOpen,
    onOpenChange: setArchiveOpen,
    pending: archiveInstitution.isPending,
    onConfirm: onArchive,
  }

  return {
    dialogs: { name: institution?.name ?? "", deleteDialog, archiveDialog },
    busy: archiveInstitution.isPending || deleteInstitution.isPending,
    openDelete: () => setDeleteOpen(true),
    openArchive: () => setArchiveOpen(true),
  }
}
