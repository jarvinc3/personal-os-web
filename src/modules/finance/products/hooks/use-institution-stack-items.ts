"use client"

import { useMemo } from "react"

import type { ProductsOverview } from "@/src/modules/finance/products/hooks/use-products-overview"
import { useFinanceIntegrity } from "@/src/modules/finance/shared/hooks/accounts/use-integrity"
import { buildInstitutionStackItems } from "@/src/modules/finance/shared/lib/accounts/institution-stack"

export function useInstitutionStackItems(
  overview: ProductsOverview,
  enabled: boolean
) {
  const integrityQuery = useFinanceIntegrity(enabled)
  const stackItems = useMemo(
    () =>
      buildInstitutionStackItems({
        institutions: overview.institutionsQuery.data ?? [],
        accounts: overview.accountsQuery.data ?? [],
        cards: overview.cardsQuery.data ?? [],
        loans: overview.loansQuery.data ?? [],
        positions: overview.balanceSheetQuery.data?.institutions,
        cash: overview.balanceSheetQuery.data?.cash,
        drifts: integrityQuery.data?.drifts ?? [],
        reconciliationItems: overview.reconciliationItems ?? [],
      }),
    [
      overview.institutionsQuery.data,
      overview.accountsQuery.data,
      overview.cardsQuery.data,
      overview.loansQuery.data,
      overview.balanceSheetQuery.data?.institutions,
      overview.balanceSheetQuery.data?.cash,
      integrityQuery.data?.drifts,
      overview.reconciliationItems,
    ]
  )

  return { integrityQuery, stackItems }
}
