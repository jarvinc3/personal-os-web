"use client"

import { Share2Icon, UsersIcon } from "lucide-react"

import type { usePlanningShareSelection } from "@/src/modules/finance/planning/hooks/use-planning-share-selection"
import { SHARE_ALL_LABEL } from "@/src/modules/finance/planning/lib/receivable-share-mode"
import {
  debtorFirstName,
  formatSharePendingTotals,
} from "@/src/modules/finance/receivables"
import {
  useRegisterTabBarSelection,
  type TabBarSelectionAction,
  type TabBarSelectionMode,
} from "@/src/shared/context/tab-bar-context"

type PlanningShareTabBarInput = {
  share: ReturnType<typeof usePlanningShareSelection>
  onOpenShare: () => void
  onExit: () => void
}

type PlanningShareSelectionModeInput = {
  active: boolean
  selectedCount: number
  pendingLabel: string
  debtorName: string | null
  onOpenShare: () => void
  onSelectAll: () => void
  onExit: () => void
}

/** Arma el modo selección de Cobros para el header y el tab bar compartidos. */
export function planningShareSelectionMode({
  active,
  selectedCount,
  pendingLabel,
  debtorName,
  onOpenShare,
  onSelectAll,
  onExit,
}: PlanningShareSelectionModeInput): TabBarSelectionMode | null {
  if (!active) {
    return null
  }
  const actions: TabBarSelectionAction[] = [
    {
      id: "share",
      label: "Compartir",
      icon: Share2Icon,
      disabled: selectedCount === 0,
      onSelect: onOpenShare,
    },
    ...(debtorName
      ? [
          {
            id: "select-all",
            label: `${SHARE_ALL_LABEL} ${debtorFirstName(debtorName)}`,
            icon: UsersIcon,
            onSelect: onSelectAll,
          },
        ]
      : []),
  ]

  return {
    count: selectedCount,
    detail: selectedCount > 0 ? `Pendiente: ${pendingLabel}` : undefined,
    actions,
    onExit,
  }
}

/**
 * Pinta la selección de cobros en el tab bar y el header compartidos: cuenta
 * con el pendiente en el header, acciones (Compartir y seleccionar todos del
 * deudor) en la cápsula y una X para salir.
 */
export function usePlanningShareTabBar({
  share,
  onOpenShare,
  onExit,
}: PlanningShareTabBarInput): void {
  useRegisterTabBarSelection(
    planningShareSelectionMode({
      active: share.shareMode.active,
      selectedCount: share.selectedForShare.length,
      pendingLabel: formatSharePendingTotals(share.sharePendingTotals),
      debtorName: share.shareDebtor,
      onOpenShare,
      onSelectAll: () => share.selectAllOfShareDebtor(),
      onExit,
    })
  )
}
