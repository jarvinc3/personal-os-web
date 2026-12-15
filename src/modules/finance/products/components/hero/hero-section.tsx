"use client"

import { GlossaryHelpButton } from "@/src/modules/help"
import { useState, type ReactNode } from "react"

import { HeroCurrencyButton } from "@/src/modules/finance/products/components/hero/hero-currency-button"
import { HeroReceivablesLine } from "@/src/modules/finance/products/components/hero/hero-receivables-line"
import {
  currencyGroupFor,
  currencyWithBalance,
  pendingReceivablesAmount,
} from "@/src/modules/finance/products/lib/currency-summary"
import { Money } from "@/src/modules/finance/shared/components/money"
import { CurrencyPickerSheet } from "@/src/modules/finance/shared/components/pickers/currency-picker-sheet"
import { FinanceHero } from "@/src/modules/finance/shared/components/layout/finance-hero"
import { FinanceHeroActions } from "@/src/modules/finance/shared/components/layout/finance-hero-actions"
import { FinanceHeroHeading } from "@/src/modules/finance/shared/components/layout/finance-hero-heading"
import { FinanceHeroTotal } from "@/src/modules/finance/shared/components/layout/finance-hero-total"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceBalanceSheetCurrencyGroup } from "@/src/modules/finance/shared/types/entities.types"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

type FinanceHeroSectionProps = {
  display: FinanceMoneyDisplay
  isPending: boolean
  hasData: boolean
  netWorth: string | null
  netWorthComplete: boolean
  netWorthHref: string
  currencyTotals: readonly FinanceBalanceSheetCurrencyGroup[]
  /** Atajos de pendientes; el grupo se esconde solo si ninguno se pinta. */
  children?: ReactNode
}

export function FinanceHeroSection({
  display,
  isPending,
  hasData,
  netWorth,
  netWorthComplete,
  netWorthHref,
  currencyTotals,
  children,
}: FinanceHeroSectionProps) {
  const [pickedCurrency, setPickedCurrency] = useState<string | null>(null)
  const currencySheet = useSheetParam(FINANCE_SHEET_KEYS.productsCurrency)

  const defaultCurrency =
    currencyWithBalance(currencyTotals, display.currency) ?? display.currency
  const activeCurrency = pickedCurrency ?? defaultCurrency
  const activeGroup = currencyGroupFor(currencyTotals, activeCurrency)
  const activeReceivables = activeGroup
    ? pendingReceivablesAmount(activeGroup.totals)
    : null
  const totalAmount = activeGroup?.totals.netWorth ?? netWorth
  let totalLabel: ReactNode
  if (isPending && !hasData) {
    totalLabel = "…"
  } else if (!netWorthComplete) {
    totalLabel = "—"
  } else {
    totalLabel = (
      <Money
        value={totalAmount}
        display={{ ...display, currency: activeCurrency, leadingSign: true }}
      />
    )
  }
  const hasCurrencies = currencyTotals.length > 0

  return (
    <>
      <FinanceHero
        corner={
          hasCurrencies ? (
            <HeroCurrencyButton
              currency={activeCurrency}
              open={currencySheet.open}
              onOpen={() => currencySheet.setOpen(true)}
            />
          ) : undefined
        }
      >
        <FinanceHeroHeading
          label="Patrimonio neto"
          aside={<GlossaryHelpButton slug="patrimonio" />}
        />

        <FinanceHeroTotal
          href={netWorthHref}
          ariaLabel="Ver desglose del patrimonio"
        >
          {totalLabel}
        </FinanceHeroTotal>

        {hasData && !netWorthComplete ? (
          <p className="text-center text-xs text-muted-foreground">
            Balance incompleto
          </p>
        ) : null}

        {activeReceivables !== null ? (
          <HeroReceivablesLine
            value={String(activeReceivables)}
            display={{ ...display, currency: activeCurrency }}
            className="flex items-center justify-center gap-1 text-xs text-muted-foreground"
          />
        ) : null}

        <FinanceHeroActions label="Pendientes">{children}</FinanceHeroActions>
      </FinanceHero>

      <CurrencyPickerSheet
        open={currencySheet.open}
        onOpenChange={currencySheet.setOpen}
        value={activeCurrency}
        enabled
        codes={currencyTotals.map((group) => group.currency)}
        showNames
        title="Monedas"
        onSelect={setPickedCurrency}
      />
    </>
  )
}
