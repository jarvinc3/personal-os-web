"use client"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { useRecordDeletion } from "@/src/modules/finance/shared/hooks/deletion/use-record-deletion"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"
import {
  useArchiveCard,
  useDeleteCard,
  useRestoreCard,
  useUnarchiveCard,
} from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import {
  FINANCE_POSITION_LIST_QUERY_KEYS,
  cardStatementsQueryKey,
  instrumentHistoryQueryKey,
} from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"

type CardRemovalOptions = {
  card: FinanceCard | null
  closeOptions: () => void
}

export function useCardRemoval({ card, closeOptions }: CardRemovalOptions) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const archiveCard = useArchiveCard()
  const deleteCard = useDeleteCard()
  const restoreCard = useRestoreCard()
  const unarchiveCard = useUnarchiveCard()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [archiveOpen, setArchiveOpen] = useState(false)
  const deletion = useRecordDeletion({
    closeDeleteDialog: () => setDeleteOpen(false),
    deleteRecord: async (permanent) => {
      if (!card) {
        throw new Error("No hay tarjeta que eliminar")
      }
      await deleteCard.mutateAsync({ id: card.id, permanent })
      return card
    },
    onDeleted: async (deletedCard, permanent) => {
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [
          instrumentHistoryQueryKey({ kind: "card", id: deletedCard.id }),
          cardStatementsQueryKey(deletedCard.id),
        ],
        listKeys: FINANCE_POSITION_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financeProducts,
      })
      if (permanent) {
        appToast.success({ text1: "Tarjeta eliminada" })
        return
      }
      showUndoToast("Tarjeta eliminada", () =>
        restoreCard.mutate(deletedCard.id, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    },
    onError: (error) => appToast.error({ text1: financeErrorMessage(error) }),
  })

  async function onArchive() {
    if (!card) {
      return
    }
    try {
      const cardId = card.id
      await archiveCard.mutateAsync(cardId)
      closeOptions()
      router.push(APP_ROUTES.app.financeProducts)
      showUndoToast("Tarjeta archivada", () =>
        unarchiveCard.mutate(cardId, {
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
    pending: deleteCard.isPending,
    onConfirm: deletion.confirmDelete,
  }
  const archiveDialog: RecordRemovalDialog = {
    open: archiveOpen,
    onOpenChange: setArchiveOpen,
    pending: archiveCard.isPending,
    onConfirm: onArchive,
  }

  return {
    dialogs: {
      name: card?.name ?? "",
      deleteDialog,
      archiveDialog,
      permanentDeleteDialog: deletion.permanentDialog,
    },
    busy: archiveCard.isPending || deleteCard.isPending,
    requestDelete() {
      setDeleteOpen(true)
    },
    requestArchive() {
      setArchiveOpen(true)
    },
  }
}
