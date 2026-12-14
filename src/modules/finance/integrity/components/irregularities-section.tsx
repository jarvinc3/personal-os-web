"use client"

import { IrregularitiesSheets } from "@/src/modules/finance/integrity/components/irregularities-sheets"
import { IrregularityIndicators } from "@/src/modules/finance/integrity/components/irregularity-indicators"
import { irregularityCounts } from "@/src/modules/finance/integrity/lib/irregularity-counts"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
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
  const { driftCount, pendingReconciliationCount } = irregularityCounts({
    drifts,
    reconciliationItems,
  })

  if (driftCount === 0 && pendingReconciliationCount === 0) {
    return null
  }

  return (
    <>
      <IrregularityIndicators
        driftCount={driftCount}
        pendingCount={pendingReconciliationCount}
        className={className}
        onOpenDrifts={() => driftSheet.setOpen(true)}
        onOpenReconciliations={() => reconciliationSheet.setOpen(true)}
      />

      <IrregularitiesSheets
        drifts={drifts}
        reconciliationItems={reconciliationItems}
        display={display}
        driftHref={driftHref}
        reconciliationHref={reconciliationHref}
        onRecalculate={onRecalculate}
        recalculatePending={recalculatePending}
      />
    </>
  )
}
