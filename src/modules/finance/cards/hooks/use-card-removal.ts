"use client"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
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

  async function onDelete() {
    if (!card) {
      return
    }
    try {
      const deletedCardId = card.id
      await deleteCard.mutateAsync(deletedCardId)
      setDeleteOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [
          instrumentHistoryQueryKey({ kind: "card", id: deletedCardId }),
          cardStatementsQueryKey(deletedCardId),
        ],
        listKeys: FINANCE_POSITION_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financeProducts,
      })
      showUndoToast("Tarjeta eliminada", () =>
        restoreCard.mutate(deletedCardId, {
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
    onConfirm: onDelete,
  }
  const archiveDialog: RecordRemovalDialog = {
    open: archiveOpen,
    onOpenChange: setArchiveOpen,
    pending: archiveCard.isPending,
    onConfirm: onArchive,
  }

  return {
    dialogs: { name: card?.name ?? "", deleteDialog, archiveDialog },
    busy: archiveCard.isPending || deleteCard.isPending,
    requestDelete() {
      setDeleteOpen(true)
    },
    requestArchive() {
      setArchiveOpen(true)
    },
  }
}
