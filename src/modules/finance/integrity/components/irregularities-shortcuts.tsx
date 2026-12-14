"use client"

import { CircleAlertIcon, ScaleIcon } from "lucide-react"

import { irregularityCounts } from "@/src/modules/finance/integrity/lib/irregularity-counts"
import { FinanceHeroShortcut } from "@/src/modules/finance/shared/components/layout/finance-hero-shortcut"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type {
  FinanceBalanceDrift,
  FinanceReconciliationStatusItem,
} from "@/src/modules/finance/shared/types/entities.types"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

type IrregularitiesShortcutsProps = {
  drifts: readonly FinanceBalanceDrift[]
  reconciliationItems: readonly FinanceReconciliationStatusItem[]
}

/** Los atajos de descuadres y sin conciliar para el grupo de la cabecera. */
export function IrregularitiesShortcuts({
  drifts,
  reconciliationItems,
}: IrregularitiesShortcutsProps) {
  const driftSheet = useSheetParam(FINANCE_SHEET_KEYS.balanceDrifts)
  const reconciliationSheet = useSheetParam(
    FINANCE_SHEET_KEYS.pendingReconciliations
  )
  const { driftCount, pendingReconciliationCount } = irregularityCounts({
    drifts,
    reconciliationItems,
  })

  if (driftCount === 0 && pendingReconciliationCount === 0) {
    return null
  }

  return (
    <>
      {driftCount > 0 ? (
        <FinanceHeroShortcut
          icon={CircleAlertIcon}
          label="Descuadres"
          tone="danger"
          count={driftCount}
          onPress={() => driftSheet.setOpen(true)}
        />
      ) : null}
      {pendingReconciliationCount > 0 ? (
        <FinanceHeroShortcut
          icon={ScaleIcon}
          label="Sin conciliar"
          tone="warning"
          count={pendingReconciliationCount}
          onPress={() => reconciliationSheet.setOpen(true)}
        />
      ) : null}
    </>
  )
}
