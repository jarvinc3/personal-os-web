"use client"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"
import {
  debtorSelectionIds,
  selectedReceivables,
} from "@/src/modules/finance/planning/lib/receivable-share-mode"
import { useReceivableShareMode } from "@/src/modules/finance/planning/hooks/use-receivable-share-mode"
import {
  formatSharePendingTotals,
  shareSelectionDebtor,
  shareSelectionTotals,
  shareableReceivables,
} from "@/src/modules/finance/receivables"

type PlanningShareSelectionInput = {
  displayedReceivables: FinanceReceivable[]
  display: FinanceMoneyDisplay
}

export function usePlanningShareSelection({
  displayedReceivables,
  display,
}: PlanningShareSelectionInput) {
  const shareMode = useReceivableShareMode()
  const shareableList = shareableReceivables(displayedReceivables)
  const selectedForShare = selectedReceivables(
    shareableList,
    shareMode.selectedIds
  )
  const shareDebtor = shareSelectionDebtor(selectedForShare)
  const sharePendingLabel = formatSharePendingTotals(
    shareSelectionTotals(selectedForShare, display)
  )

  function selectAllOfShareDebtor() {
    shareMode.selectMany(
      debtorSelectionIds({
        receivables: shareableList,
        selectedIds: shareMode.selectedIds,
      })
    )
  }

  return {
    shareMode,
    shareableList,
    selectedForShare,
    shareDebtor,
    sharePendingLabel,
    selectAllOfShareDebtor,
  }
}
