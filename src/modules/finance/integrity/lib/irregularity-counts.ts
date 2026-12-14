import { pendingReconciliationItems } from "@/src/modules/finance/shared/lib/reconciliation/reconciliation-pending"
import type {
  FinanceBalanceDrift,
  FinanceReconciliationStatusItem,
} from "@/src/modules/finance/shared/types/entities.types"

type IrregularityCountsInput = {
  drifts: readonly FinanceBalanceDrift[]
  reconciliationItems: readonly FinanceReconciliationStatusItem[]
}

export type IrregularityCounts = {
  driftCount: number
  pendingReconciliationCount: number
}

/** Cuántos descuadres y productos sin conciliar esperan revisión. */
export function irregularityCounts({
  drifts,
  reconciliationItems,
}: IrregularityCountsInput): IrregularityCounts {
  return {
    driftCount: drifts.length,
    pendingReconciliationCount:
      pendingReconciliationItems(reconciliationItems).length,
  }
}
