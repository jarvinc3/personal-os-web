"use client"

import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import {
  useDismissMerchantDuplicate,
  useMergeMerchant,
  useMerchants,
  useUndoDismissMerchantDuplicate,
} from "@/src/modules/finance/shared/hooks/use-merchants"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/finance-error"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/finance-query-options"
import type { FinanceMerchantDuplicate } from "@/src/modules/finance/shared/types/entities"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useEventSheet } from "@/src/shared/hooks/use-event-sheet"
import { appToast } from "@/src/shared/lib/app-toast"
import { useRouter } from "next/navigation"
import { useState } from "react"

export type MerchantMergeTarget = { id: string; name: string }

type MerchantMergeOptions = {
  merchantId: string
  month: { dateFrom: string; dateTo: string }
}

/** Merge sheet of a merchant and its duplicate dismissal, with their state. */
export function useMerchantMerge({ merchantId, month }: MerchantMergeOptions) {
  const router = useRouter()
  const sheet = useEventSheet(FINANCE_SHEET_KEYS.merchantMerge)
  const [target, setTarget] = useState<MerchantMergeTarget | null>(null)
  const [search, setSearch] = useState("")
  const merge = useMergeMerchant()
  const dismiss = useDismissMerchantDuplicate()
  const undoDismiss = useUndoDismissMerchantDuplicate()
  const candidatesQuery = useMerchants(sheet.open, {
    search: search.trim() || undefined,
    dateFrom: month.dateFrom,
    dateTo: month.dateTo,
  })
  const candidates = infiniteListItems(candidatesQuery.data).filter(
    (candidate) => candidate.id !== merchantId
  )

  function onOpenChange(next: boolean) {
    sheet.onOpenChange(next)
    if (!next) {
      setTarget(null)
      setSearch("")
    }
  }

  function openSheetWithTarget(next: MerchantMergeTarget) {
    setTarget(next)
    sheet.openSheet()
  }

  async function onConfirm() {
    if (!target) {
      return
    }
    try {
      const merged = await merge.mutateAsync({
        id: merchantId,
        targetId: target.id,
      })
      appToast.success({ text1: `Unido en ${merged.name}` })
      setTarget(null)
      sheet.closeSheet()
      router.replace(APP_ROUTES.app.financeMerchant(merged.id))
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  function onDismiss(candidate: FinanceMerchantDuplicate) {
    dismiss.mutate(
      { id: merchantId, otherId: candidate.id },
      {
        onSuccess: () => {
          showUndoToast(`«${candidate.name}» marcado como otro comercio`, () =>
            undoDismiss.mutate({ id: merchantId, otherId: candidate.id })
          )
        },
        onError: (error) =>
          appToast.error({ text1: financeErrorMessage(error) }),
      }
    )
  }

  return {
    open: sheet.open,
    onOpenChange,
    openSheet: () => sheet.openSheet(),
    openSheetWithTarget,
    search,
    onSearchChange: setSearch,
    target,
    onSelect: setTarget,
    candidates,
    hasNextPage: candidatesQuery.hasNextPage,
    isFetchingNextPage: candidatesQuery.isFetchingNextPage,
    onLoadMore: () => void candidatesQuery.fetchNextPage(),
    pending: merge.isPending,
    onConfirm,
    onDismiss,
    dismissPending: dismiss.isPending,
  }
}

export type MerchantMergeState = ReturnType<typeof useMerchantMerge>
