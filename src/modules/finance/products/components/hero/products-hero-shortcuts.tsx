"use client"

import { ImportsReviewEntry } from "@/src/modules/finance/imports-review"
import { IrregularitiesShortcuts } from "@/src/modules/finance/integrity"
import { ProposalsEntry } from "@/src/modules/finance/product-proposals"
import type {
  FinanceBalanceDrift,
  FinanceReconciliationStatusItem,
} from "@/src/modules/finance/shared/types/entities.types"

type ProductsHeroShortcutsProps = {
  isEnabled: boolean
  drifts: readonly FinanceBalanceDrift[]
  reconciliationItems: readonly FinanceReconciliationStatusItem[]
}

/**
 * Atajos de trabajo pendiente de la cabecera de Productos. Cada uno decide si
 * se pinta según sus datos; el grupo se esconde cuando ninguno lo hace.
 */
export function ProductsHeroShortcuts({
  isEnabled,
  drifts,
  reconciliationItems,
}: ProductsHeroShortcutsProps) {
  return (
    <>
      <ProposalsEntry isEnabled={isEnabled} />
      <ImportsReviewEntry isEnabled={isEnabled} />
      <IrregularitiesShortcuts
        drifts={drifts}
        reconciliationItems={reconciliationItems}
      />
    </>
  )
}
