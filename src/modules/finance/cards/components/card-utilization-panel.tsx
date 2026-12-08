"use client"

import { GlossaryHelpButton } from "@/src/modules/help"
import {
  cardDisplayAmount,
  cardUtilization,
  type FinanceCardDisplayBalance,
} from "@/src/modules/finance/shared/lib/instruments/cards/card-balances"
import {
  formatFinanceMoney,
  parseFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"

type CardUtilizationPanelProps = {
  balance: FinanceCardDisplayBalance
  display: FinanceMoneyDisplay
}

export function CardUtilizationPanel({
  balance,
  display,
}: CardUtilizationPanelProps) {
  const available = cardDisplayAmount(balance)
  const creditLimit = parseFinanceMoney(balance.creditLimit ?? null)
  if (creditLimit === null || available === null) {
    return null
  }
  const utilization = cardUtilization({ available, creditLimit })
  if (utilization === null) {
    return null
  }
  const moneyDisplay = { ...display, currency: balance.currency }

  return (
    <div className="flex flex-col gap-2 rounded-xl bg-white/10 p-3 text-white">
      <div className="flex items-center justify-between gap-3 text-xs text-white/70">
        <span>Utilización {Math.round(utilization.utilizationPct)}%</span>
        <span>Disponible {formatFinanceMoney(available, moneyDisplay)}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
        <div
          className="h-full rounded-full bg-white"
          style={{ width: `${Math.min(100, utilization.utilizationPct)}%` }}
        />
      </div>
      <p className="flex items-center gap-1 text-xs text-white/70">
        Límite {formatFinanceMoney(creditLimit, moneyDisplay)}
        <GlossaryHelpButton
          slug="limite-de-credito"
          className="text-white/70 hover:text-white"
        />
      </p>
      {utilization.overdraft > 0 ? (
        <p className="text-xs font-medium text-white">
          Sobregiro {formatFinanceMoney(utilization.overdraft, moneyDisplay)}
        </p>
      ) : null}
    </div>
  )
}
