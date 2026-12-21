"use client"

import { CheckIcon, CoinsIcon } from "lucide-react"

import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { ReconciliationBalance } from "@/src/modules/finance/reconciliation/lib/reconciliation-target"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { cn } from "@/src/shared/lib/utils"

type ReconciliationCurrenciesSectionProps = {
  balances: readonly ReconciliationBalance[]
  selectedCurrency: string
  display: FinanceMoneyDisplay
  onSelect: (currency: string) => void
}

export function ReconciliationCurrenciesSection({
  balances,
  selectedCurrency,
  display,
  onSelect,
}: ReconciliationCurrenciesSectionProps) {
  return (
    <SummarySection title="Monedas" icon={CoinsIcon}>
      {balances.map((balance) => {
        const selected = balance.currency === selectedCurrency
        return (
          <button
            key={balance.currency}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(balance.currency)}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm",
              selected
                ? "border-primary bg-primary/10"
                : "border-border bg-card"
            )}
          >
            <CoinsIcon
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden
            />
            <span className="min-w-0 flex-1 font-medium">
              {balance.currency}
            </span>
            <span className="text-muted-foreground tabular-nums">
              <Money
                value={balance.balance}
                display={{ ...display, currency: balance.currency }}
              />
            </span>
            {selected ? (
              <CheckIcon className="size-4 shrink-0" aria-hidden />
            ) : null}
          </button>
        )
      })}
    </SummarySection>
  )
}
