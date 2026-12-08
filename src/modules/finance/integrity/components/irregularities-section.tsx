"use client"

import { useState } from "react"

import { IrregularityIndicators } from "@/src/modules/finance/integrity/components/irregularity-indicators"
import { IrregularityRecalculateDialog } from "@/src/modules/finance/integrity/components/irregularity-recalculate-dialog"
import { IrregularitiesDriftsSheet } from "@/src/modules/finance/integrity/components/irregularities-drifts-sheet"
import { IrregularitiesReconciliationSheet } from "@/src/modules/finance/integrity/components/irregularities-reconciliation-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { pendingReconciliationItems } from "@/src/modules/finance/shared/lib/reconciliation/reconciliation-pending"
import type {
  FinanceBalanceDrift,
  FinanceReconciliationStatusItem,
} from "@/src/modules/finance/shared/types/entities.types"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

type IrregularitiesSectionProps = {
  drifts: readonly FinanceBalanceDrift[]
  reconciliationItems: readonly FinanceReconciliationStatusItem[]
  display: FinanceMoneyDisplay
  /** Product detail where the movement history can be reviewed. */
  driftHref: (drift: FinanceBalanceDrift) => string | null
  /** Product detail with its reconciliation sheet already open. */
  reconciliationHref: (item: FinanceReconciliationStatusItem) => string | null
  onRecalculate: (drift: FinanceBalanceDrift) => void
  recalculatePending: boolean
  className?: string
}

/** The two irregularity indicators with their sheets and glossary help. */
export function IrregularitiesSection({
  drifts,
  reconciliationItems,
  display,
  driftHref,
  reconciliationHref,
  onRecalculate,
  recalculatePending,
  className,
}: IrregularitiesSectionProps) {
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
      <IrregularityIndicators
        driftCount={drifts.length}
        pendingCount={pendingReconciliations.length}
        className={className}
        onOpenDrifts={() => driftSheet.setOpen(true)}
        onOpenReconciliations={() => reconciliationSheet.setOpen(true)}
      />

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
        pending={recalculatePending}
        onOpenChange={setConfirmDrift}
        onConfirm={onRecalculate}
      />
    </>
  )
}
