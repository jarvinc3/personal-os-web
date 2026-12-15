"use client"

import {
  BanknoteIcon,
  CreditCardIcon,
  HandCoinsIcon,
  LandmarkIcon,
  WalletIcon,
} from "lucide-react"

import { Money } from "@/src/modules/finance/shared/components/money"
import { WealthGroupSection } from "@/src/modules/finance/wealth/components/wealth-group-section"
import { WealthLineGroup } from "@/src/modules/finance/wealth/components/wealth-line"
import type { FinanceBalanceSheetCurrencyGroup } from "@/src/modules/finance/shared/types/entities.types"
import type { FinanceBalanceDrift } from "@/src/modules/finance/shared/types/entities.types"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"

type WealthCurrencyGroupsProps = {
  group: FinanceBalanceSheetCurrencyGroup
  display: FinanceMoneyDisplay
  drifts: readonly FinanceBalanceDrift[]
}

export function WealthCurrencyGroups({
  group,
  display,
  drifts,
}: WealthCurrencyGroupsProps) {
  const money = { ...display, currency: group.currency }
  const hasAssets =
    group.accounts.length > 0 ||
    group.cash.length > 0 ||
    group.receivables.length > 0
  const hasLiabilities = group.creditCards.length > 0 || group.loans.length > 0

  return (
    <>
      <WealthGroupSection
        title="Activos"
        totalLabel={<Money value={group.totals.assets} display={money} />}
        isEmpty={!hasAssets}
        emptyLabel={`Sin activos en ${group.currency}.`}
      >
        <WealthLineGroup
          title="Cuentas"
          icon={LandmarkIcon}
          lines={group.accounts}
          display={display}
          drifts={drifts}
        />
        <WealthLineGroup
          title="Efectivo"
          icon={BanknoteIcon}
          lines={group.cash}
          display={display}
          drifts={drifts}
          helpSlug="efectivo"
        />
        <WealthLineGroup
          title="Por cobrar"
          icon={HandCoinsIcon}
          lines={group.receivables}
          display={display}
          drifts={drifts}
          helpSlug="por-cobrar"
        />
      </WealthGroupSection>

      <WealthGroupSection
        title="Deudas"
        totalLabel={<Money value={group.totals.liabilities} display={money} />}
        isEmpty={!hasLiabilities}
        emptyLabel={`Sin deudas en ${group.currency}.`}
      >
        <WealthLineGroup
          title="Tarjetas"
          icon={CreditCardIcon}
          lines={group.creditCards}
          display={display}
          drifts={drifts}
          helpSlug="tarjeta"
        />
        <WealthLineGroup
          title="Préstamos"
          icon={WalletIcon}
          lines={group.loans}
          display={display}
          drifts={drifts}
          helpSlug="prestamo"
        />
      </WealthGroupSection>
    </>
  )
}
