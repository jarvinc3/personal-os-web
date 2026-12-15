"use client"

import { PlusIcon, WalletIcon } from "lucide-react"

import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCardBalance } from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Button } from "@/src/shared/components/ui/button"
import { cn } from "@/src/shared/lib/utils"

type CardBalanceCurrenciesProps = {
  balances: readonly FinanceCardBalance[]
  selectedCurrency: string
  isAdding: boolean
  canAddCurrency: boolean
  display: FinanceMoneyDisplay | undefined
  locale: string
  onSelect: (currency: string) => void
  onAdd: () => void
}

export function CardBalanceCurrencies({
  balances,
  selectedCurrency,
  isAdding,
  canAddCurrency,
  display,
  locale,
  onSelect,
  onAdd,
}: CardBalanceCurrenciesProps) {
  return (
    <SummarySection title="Monedas" icon={WalletIcon}>
      {balances.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item.currency)}
          className={cn(
            "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm",
            !isAdding && selectedCurrency === item.currency
              ? "border-primary bg-primary/10"
              : "border-border bg-card"
          )}
        >
          <span className="font-medium">{item.currency}</span>
          <span className="text-muted-foreground tabular-nums">
            <Money
              value={item.balance}
              display={{
                currency: item.currency,
                showCents: display?.showCents ?? true,
                compactNumbers: display?.compactNumbers ?? false,
                locale,
              }}
            />
          </span>
        </button>
      ))}
      {canAddCurrency ? (
        <Button type="button" variant="outline" onClick={onAdd}>
          <PlusIcon />
          Agregar moneda
        </Button>
      ) : null}
    </SummarySection>
  )
}
