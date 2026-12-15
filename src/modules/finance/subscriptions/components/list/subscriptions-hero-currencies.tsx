import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { SubscriptionCurrencyTotal } from "@/src/modules/finance/subscriptions/lib/subscription-calendar"

type SubscriptionsHeroCurrenciesProps = {
  byCurrency: readonly SubscriptionCurrencyTotal[]
  display: FinanceMoneyDisplay
}

/** Gasto del mes de cada moneda, por separado y sin convertir entre sí. */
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
              {cost.currency} · {cost.count} cobro{cost.count === 1 ? "" : "s"}
            </span>
            <span className="text-xl font-bold tabular-nums">
              <Money value={cost.total} display={costDisplay} />
            </span>
          </div>
        )
      })}
    </div>
  )
}
