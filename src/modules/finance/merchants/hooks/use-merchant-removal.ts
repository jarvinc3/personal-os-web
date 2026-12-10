"use client"

import {
  useDeleteMerchant,
  useRestoreMerchant,
} from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { FINANCE_TRANSACTION_LIST_QUERY_KEYS } from "@/src/modules/finance/shared/lib/ledger/queries/delete-query-keys"
import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import type { FinanceMerchant } from "@/src/modules/finance/shared/types/entities.types"
import {
  FINANCE_MERCHANTS_QUERY_KEY,
  FINANCE_RECURRING_QUERY_KEY,
} from "@/src/modules/finance/shared/types/api.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"

type MerchantRemovalOptions = {
  merchant: FinanceMerchant | null
}

export function useMerchantRemoval({ merchant }: MerchantRemovalOptions) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const deleteMerchant = useDeleteMerchant()
  const restoreMerchant = useRestoreMerchant()
  const [deleteOpen, setDeleteOpen] = useState(false)

  async function onDelete() {
    if (!merchant) {
      return
    }
    try {
      const deletedMerchantId = merchant.id
      await deleteMerchant.mutateAsync(deletedMerchantId)
      setDeleteOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [
          [...FINANCE_MERCHANTS_QUERY_KEY, "detail", deletedMerchantId],
          [...FINANCE_MERCHANTS_QUERY_KEY, "duplicates", deletedMerchantId],
        ],
        listKeys: [
          { queryKey: [...FINANCE_MERCHANTS_QUERY_KEY, "list"] },
          ...FINANCE_TRANSACTION_LIST_QUERY_KEYS,
          { queryKey: FINANCE_RECURRING_QUERY_KEY },
        ],
        href: APP_ROUTES.app.financeMerchants,
      })
      showUndoToast("Comercio borrado", () =>
        restoreMerchant.mutate(deletedMerchantId, {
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
    pending: deleteMerchant.isPending,
    onConfirm: onDelete,
  }

  return {
    dialogs: { name: merchant?.name ?? "", deleteDialog },
    busy: deleteMerchant.isPending,
    requestDelete() {
      setDeleteOpen(true)
    },
  }
}
