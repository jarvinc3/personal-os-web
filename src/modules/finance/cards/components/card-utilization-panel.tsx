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

/** Texto y barra sobre el color de la tarjeta: blanco en tonos oscuros, negro en los claros. */
const PANEL_SURFACE_CLASS = {
  dark: {
    base: "text-white",
    muted: "text-white/70",
    action: "text-white/70 hover:text-white",
    track: "bg-white/20",
    fill: "bg-white",
  },
  light: {
    base: "text-black",
    muted: "text-black",
    action: "text-black hover:text-black",
    track: "bg-black/15",
    fill: "bg-black",
  },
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
  const surfaceClass = PANEL_SURFACE_CLASS[onLightSurface ? "light" : "dark"]

  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-xl bg-white/10 p-3",
        surfaceClass.base
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between gap-3 text-xs",
          surfaceClass.muted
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
          surfaceClass.track
        )}
      >
        <div
          className={cn("h-full rounded-full", surfaceClass.fill)}
          style={{ width: `${utilizationPct}%` }}
        />
      </div>
      <p className={cn("flex items-center gap-1 text-xs", surfaceClass.muted)}>
        Límite {formatFinanceMoney(creditLimit, moneyDisplay)}
        <GlossaryHelpButton
          slug="limite-de-credito"
          className={surfaceClass.action}
        />
      </p>
      {utilization.overdraft > 0 ? (
        <p className={cn("text-xs font-medium", surfaceClass.base)}>
          Sobregiro {formatFinanceMoney(utilization.overdraft, moneyDisplay)}
        </p>
      ) : null}
    </div>
  )
}
