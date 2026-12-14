"use client"

import { useState } from "react"

import { IrregularitiesDriftsSheet } from "@/src/modules/finance/integrity/components/irregularities-drifts-sheet"
import { IrregularitiesReconciliationSheet } from "@/src/modules/finance/integrity/components/irregularities-reconciliation-sheet"
import { IrregularityRecalculateDialog } from "@/src/modules/finance/integrity/components/irregularity-recalculate-dialog"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { pendingReconciliationItems } from "@/src/modules/finance/shared/lib/reconciliation/reconciliation-pending"
import type {
  FinanceBalanceDrift,
  FinanceReconciliationStatusItem,
} from "@/src/modules/finance/shared/types/entities.types"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

type IrregularitiesSheetsProps = {
  drifts: readonly FinanceBalanceDrift[]
  reconciliationItems: readonly FinanceReconciliationStatusItem[]
  display: FinanceMoneyDisplay
  /** Product detail where the movement history can be reviewed. */
  driftHref: (drift: FinanceBalanceDrift) => string | null
  /** Product detail with its reconciliation sheet already open. */
  reconciliationHref: (item: FinanceReconciliationStatusItem) => string | null
  onRecalculate: (drift: FinanceBalanceDrift) => void
  recalculatePending: boolean
}

/** Hojas de descuadres y sin conciliar, y el diálogo de recálculo. */
export function IrregularitiesSheets({
  drifts,
  reconciliationItems,
  display,
  driftHref,
  reconciliationHref,
  onRecalculate,
  recalculatePending,
}: IrregularitiesSheetsProps) {
  const driftSheet = useSheetParam(FINANCE_SHEET_KEYS.balanceDrifts)
  const reconciliationSheet = useSheetParam(
    FINANCE_SHEET_KEYS.pendingReconciliations
  )
  const [confirmDrift, setConfirmDrift] = useState<FinanceBalanceDrift | null>(
    null
  )
  const pendingReconciliations = pendingReconciliationItems(reconciliationItems)

  if (drifts.length === 0 && pendingReconciliations.length === 0) {
    return null
  }

  return (
    <>
      <IrregularitiesDriftsSheet
        open={driftSheet.open}
        onOpenChange={driftSheet.setOpen}
        drifts={drifts}
        display={display}
        driftHref={driftHref}
        pending={recalculatePending}
        onRecalculate={setConfirmDrift}
      />

      <IrregularitiesReconciliationSheet
        open={reconciliationSheet.open}
        onOpenChange={reconciliationSheet.setOpen}
        items={pendingReconciliations}
        display={display}
        reconciliationHref={reconciliationHref}
      />

      <IrregularityRecalculateDialog
        drift={confirmDrift}
        onOpenChange={setConfirmDrift}
        onConfirm={onRecalculate}
        pending={recalculatePending}
      />
    </>
  )
}
