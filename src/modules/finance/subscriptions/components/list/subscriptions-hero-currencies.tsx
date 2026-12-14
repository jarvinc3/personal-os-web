import {
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSubscriptionCurrencyCost } from "@/src/modules/finance/shared/types/entities.types"

type SubscriptionsHeroCurrenciesProps = {
  byCurrency: readonly FinanceSubscriptionCurrencyCost[]
  display: FinanceMoneyDisplay
}

/** Costo mensual de cada moneda, por separado y sin convertir entre sí. */
export function SubscriptionsHeroCurrencies({
  byCurrency,
  display,
}: SubscriptionsHeroCurrenciesProps) {
  return (
    <div className="grid w-full grid-cols-2 gap-2">
      {byCurrency.map((cost) => {
        const costDisplay = { ...display, currency: cost.currency }
        return (
          <div
            key={cost.currency}
            className="flex flex-col items-center rounded-xl bg-muted/50 px-2 py-1.5"
          >
            <span className="text-xs text-muted-foreground">
              {cost.currency} · {cost.activeCount} activa
              {cost.activeCount === 1 ? "" : "s"}
            </span>
            <span className="text-xl font-bold tabular-nums">
              {formatFinanceMoney(cost.monthlyCost, costDisplay)}
            </span>
            <span className="text-[11px] text-muted-foreground">
              {formatFinanceMoney(cost.annualCost, costDisplay)} al año
            </span>
          </div>
        )
      })}
    </div>
  )
}
