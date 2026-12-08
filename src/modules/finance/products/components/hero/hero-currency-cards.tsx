"use client"

import Link from "next/link"

import { HeroReceivablesLine } from "@/src/modules/finance/products/components/hero/hero-receivables-line"
import { receivablesLine } from "@/src/modules/finance/products/lib/currency-summary"
import {
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceBalanceSheetCurrencyGroup } from "@/src/modules/finance/shared/types/entities.types"

const HERO_LABEL_CLASS =
  "text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase"

type HeroCurrencyCardsProps = {
  currencyTotals: readonly FinanceBalanceSheetCurrencyGroup[]
  display: FinanceMoneyDisplay
  netWorthHref: string
}

export function HeroCurrencyCards({
  currencyTotals,
  display,
  netWorthHref,
}: HeroCurrencyCardsProps) {
  const onlyCurrency = currencyTotals.length === 1 ? currencyTotals[0] : null
  return (
    <div className="flex flex-col gap-2 px-2 pb-2">
      <p className={HERO_LABEL_CLASS}>Por moneda</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {currencyTotals.map((group) => {
          const receivables = receivablesLine(group, display)
          const groupTotal =
            group.totals.netWorth === null
              ? "Balance incompleto"
              : formatFinanceMoney(group.totals.netWorth, {
                  ...display,
                  currency: group.currency,
                  leadingSign: true,
                })
          return (
            <div
              key={group.currency}
              className="flex flex-col gap-1 rounded-2xl border border-border bg-card px-3 py-2"
            >
              <span className="text-xs text-muted-foreground">
                {group.currency}
              </span>
              <Link
                href={netWorthHref}
                aria-label={`Ver el desglose del patrimonio en ${group.currency}`}
                className="rounded-md text-xl font-bold tracking-tight whitespace-nowrap tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {groupTotal}
              </Link>
              {receivables ? (
                <HeroReceivablesLine
                  amount={receivables}
                  className="flex items-center gap-1 text-xs text-muted-foreground"
                />
              ) : null}
            </div>
          )
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        {currencyTotals.length > 1
          ? "Cada moneda va por separado; no se convierten entre sí."
          : `Se muestra en ${onlyCurrency?.currency}, sin convertir a ${display.currency}.`}
      </p>
    </div>
  )
}
