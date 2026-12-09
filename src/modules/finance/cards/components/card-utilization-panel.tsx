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
import { cn } from "@/src/shared/lib/utils"

type CardUtilizationPanelProps = {
  balance: FinanceCardDisplayBalance
  display: FinanceMoneyDisplay
  /** El acento de la tarjeta es claro y el texto blanco no llega a AA. */
  onLightSurface: boolean
}

export function CardUtilizationPanel({
  balance,
  display,
  onLightSurface,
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
  const utilizationPct = Math.min(100, Math.max(0, utilization.utilizationPct))
  const mutedClassName = onLightSurface ? "text-black" : "text-white/70"

  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-xl bg-white/10 p-3",
        onLightSurface ? "text-black" : "text-white"
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between gap-3 text-xs",
          mutedClassName
        )}
      >
        <span>Utilización {Math.round(utilization.utilizationPct)}%</span>
        <span>Disponible {formatFinanceMoney(available, moneyDisplay)}</span>
      </div>
      <div
        role="progressbar"
        aria-label="Utilización de la tarjeta"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(utilizationPct)}
        className={cn(
          "h-2 w-full overflow-hidden rounded-full",
          onLightSurface ? "bg-black/15" : "bg-white/20"
        )}
      >
        <div
          className={cn(
            "h-full rounded-full",
            onLightSurface ? "bg-black" : "bg-white"
          )}
          style={{ width: `${utilizationPct}%` }}
        />
      </div>
      <p className={cn("flex items-center gap-1 text-xs", mutedClassName)}>
        Límite {formatFinanceMoney(creditLimit, moneyDisplay)}
        <GlossaryHelpButton
          slug="limite-de-credito"
          className={
            onLightSurface
              ? "text-black hover:text-black"
              : "text-white/70 hover:text-white"
          }
        />
      </p>
      {utilization.overdraft > 0 ? (
        <p
          className={cn(
            "text-xs font-medium",
            onLightSurface ? "text-black" : "text-white"
          )}
        >
          Sobregiro {formatFinanceMoney(utilization.overdraft, moneyDisplay)}
        </p>
      ) : null}
    </div>
  )
}
