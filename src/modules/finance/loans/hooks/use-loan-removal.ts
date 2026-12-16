"use client"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"
import {
  LOAN_LIST_QUERY_KEYS,
  loanInstallmentsQueryKey,
  loanScheduleQueryKey,
} from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import {
  useArchiveLoan,
  useDeleteLoan,
  useRestoreLoan,
  useUnarchiveLoan,
} from "@/src/modules/finance/shared/hooks/instruments/use-loans"
import type { FinanceLoan } from "@/src/modules/finance/shared/types/entities.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"

type LoanRemovalOptions = {
  loan?: FinanceLoan | null
  title?: string
  closeOptions?: () => void
  /** La fila vive en la lista: al archivar o eliminar, la pantalla sigue. */
  stayOnPage?: boolean
}

export function useLoanRemoval({
  loan = null,
  title,
  closeOptions,
  stayOnPage = false,
}: LoanRemovalOptions = {}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const archiveLoan = useArchiveLoan()
  const deleteLoan = useDeleteLoan()
  const restoreLoan = useRestoreLoan()
  const unarchiveLoan = useUnarchiveLoan()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [archiveOpen, setArchiveOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<FinanceLoan | null>(null)
  const [archiveTarget, setArchiveTarget] = useState<FinanceLoan | null>(null)
  const deleting = deleteTarget ?? loan
  const active = deleteTarget ?? archiveTarget ?? loan
  const activeTitle =
    title ?? (active ? active.name?.trim() || active.lenderName : "")

  async function archive(target: FinanceLoan | null) {
    if (!target) {
      return
    }
    try {
      const loanId = target.id
      await archiveLoan.mutateAsync(loanId)
      closeOptions?.()
      if (!stayOnPage) {
        router.push(APP_ROUTES.app.financePlanning)
      }
      showUndoToast("Préstamo archivado", () =>
        unarchiveLoan.mutate(loanId, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onDelete() {
    if (!deleting) {
      return
    }
    try {
      const deletedLoanId = deleting.id
      await deleteLoan.mutateAsync(deletedLoanId)
      setDeleteOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: stayOnPage ? () => {} : (href) => router.replace(href),
        detailKeys: [
          loanInstallmentsQueryKey(deletedLoanId),
          loanScheduleQueryKey(deletedLoanId),
        ],
        listKeys: LOAN_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financePlanning,
      })
      showUndoToast("Préstamo eliminado", () =>
        restoreLoan.mutate(deletedLoanId, {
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
    pending: deleteLoan.isPending,
    onConfirm: onDelete,
  }
  const archiveDialog: RecordRemovalDialog = {
    open: archiveOpen,
    onOpenChange: setArchiveOpen,
    pending: archiveLoan.isPending,
    onConfirm: () => void archive(archiveTarget ?? deleteTarget ?? loan),
  }

  return {
    dialogs: { name: activeTitle, deleteDialog, archiveDialog },
    busy: archiveLoan.isPending || deleteLoan.isPending,
    requestDelete(target?: FinanceLoan) {
      if (target) {
        setDeleteTarget(target)
      }
      setDeleteOpen(true)
    },
    requestArchive(target?: FinanceLoan) {
      if (target) {
        setArchiveTarget(target)
      }
      setArchiveOpen(true)
    },
    /** La acción reversible se ejecuta y ofrece Deshacer, sin confirmación. */
    archiveNow(target?: FinanceLoan) {
      return archive(target ?? archiveTarget ?? loan)
    },
  }
}
