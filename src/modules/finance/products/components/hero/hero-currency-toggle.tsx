"use client"

import type { FinanceBalanceSheetCurrencyGroup } from "@/src/modules/finance/shared/types/entities.types"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"

type HeroCurrencyToggleProps = {
  currencyTotals: readonly FinanceBalanceSheetCurrencyGroup[]
  activeCurrency: string
  onPick: (currency: string) => void
}

export function HeroCurrencyToggle({
  currencyTotals,
  activeCurrency,
  onPick,
}: HeroCurrencyToggleProps) {
  return (
    <Field className="gap-1">
      <FieldLabel>Moneda del anillo</FieldLabel>
      <ToggleGroup
        value={[activeCurrency]}
        onValueChange={(next) => {
          if (next.length > 0) {
            onPick(next[0])
          }
        }}
        variant="outline"
        size="sm"
        aria-label="Moneda del anillo"
      >
        {currencyTotals.map((group) => (
          <ToggleGroupItem
            key={group.currency}
            value={group.currency}
            className="rounded-full"
          >
            {group.currency}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Field>
  )
}
