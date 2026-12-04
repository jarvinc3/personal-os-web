"use client"

import { InstitutionDetailHero } from "@/src/modules/finance/institutions/components/institution-detail-hero"
import {
  InstitutionProductTabs,
  type InstitutionProductTab,
} from "@/src/modules/finance/institutions/components/institution-product-tabs"
import { IrregularitiesSection } from "@/src/modules/finance/integrity"
import {
  productDetailHref,
  reconciliationProductHref,
} from "@/src/modules/finance/reconciliation/lib/reconciliation-links"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type {
  FinanceAccount,
  FinanceBalanceDrift,
  FinanceCard,
  FinanceInstitution,
  FinanceLoan,
  FinanceReconciliationStatusItem,
} from "@/src/modules/finance/shared/types/entities"
import { useState } from "react"

type InstitutionProducts = {
  accounts: FinanceAccount[]
  cards: FinanceCard[]
  loans: FinanceLoan[]
}

type InstitutionDetailContentProps = {
  institution: FinanceInstitution
  accent: string
  isCash: boolean
  counts: { accounts: number; cards: number; loans: number }
  balanceText: string
  balanceLines: Array<{ currency: string; amount: string }>
  incompleteCardName: string | null
  onCompleteLimit: () => void
  cashLoans: FinanceLoan[]
  products: InstitutionProducts
  accounts: FinanceAccount[]
  cards: FinanceCard[]
  money: FinanceMoneyDisplay
  drifts: readonly FinanceBalanceDrift[]
  reconciliations: readonly FinanceReconciliationStatusItem[]
  recalculatePending: boolean
  onRecalculate: (drift: FinanceBalanceDrift) => void
  onCreate: {
    account: () => void
    card: () => void
    loan: () => void
  }
}

/** Hero, irregularities and product tabs of the institution detail. */
export function InstitutionDetailContent({
  institution,
  accent,
  isCash,
  counts,
  balanceText,
  balanceLines,
  incompleteCardName,
  onCompleteLimit,
  cashLoans,
  products,
  accounts,
  cards,
  money,
  drifts,
  reconciliations,
  recalculatePending,
  onRecalculate,
  onCreate,
}: InstitutionDetailContentProps) {
  const [tab, setTab] = useState<InstitutionProductTab>("accounts")

  return (
    <div className="-mx-4 -mt-4 flex flex-col gap-3 overflow-hidden md:-mx-6">
      <InstitutionDetailHero
        institution={institution}
        accent={accent}
        isCash={isCash}
        counts={counts}
        balanceText={balanceText}
        balanceLines={balanceLines}
        incompleteCardName={incompleteCardName}
        onCompleteLimit={onCompleteLimit}
      />
      <IrregularitiesSection
        drifts={drifts}
        reconciliationItems={reconciliations}
        display={money}
        driftHref={(drift) =>
          productDetailHref({
            target: { accountId: drift.accountId, cardId: drift.cardId },
            accounts,
            cards,
          })
        }
        reconciliationHref={(item) =>
          reconciliationProductHref({ item, accounts, cards })
        }
        recalculatePending={recalculatePending}
        onRecalculate={onRecalculate}
        className="mx-4"
      />
      <InstitutionProductTabs
        tab={tab}
        onTabChange={setTab}
        institution={institution}
        isCash={isCash}
        cashLoans={cashLoans}
        products={products}
        allAccounts={accounts}
        display={money}
        onCreate={onCreate}
      />
    </div>
  )
}
