"use client"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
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
  loan: FinanceLoan | null
  title: string
  closeOptions: () => void
}

export function useLoanRemoval({
  loan,
  title,
  closeOptions,
}: LoanRemovalOptions) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const archiveLoan = useArchiveLoan()
  const deleteLoan = useDeleteLoan()
  const restoreLoan = useRestoreLoan()
  const unarchiveLoan = useUnarchiveLoan()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [archiveOpen, setArchiveOpen] = useState(false)

  async function onArchive() {
    if (!loan) {
      return
    }
    try {
      const loanId = loan.id
      await archiveLoan.mutateAsync(loanId)
      closeOptions()
      router.push(APP_ROUTES.app.financePlanning)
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
    if (!loan) {
      return
    }
    try {
      const deletedLoanId = loan.id
      await deleteLoan.mutateAsync(deletedLoanId)
      setDeleteOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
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
    onConfirm: onArchive,
  }

  return {
    dialogs: { name: title, deleteDialog, archiveDialog },
    busy: archiveLoan.isPending || deleteLoan.isPending,
    requestDelete() {
      setDeleteOpen(true)
    },
    requestArchive() {
      setArchiveOpen(true)
    },
  }
}
