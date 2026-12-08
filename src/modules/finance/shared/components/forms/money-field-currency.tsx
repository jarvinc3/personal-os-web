"use client"

import { CurrencyTriggerLabel } from "@/src/modules/finance/shared/components/currency-flag"
import { Button } from "@/src/shared/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"

type MoneyFieldCurrencyProps = {
  currency: string
  currencyError?: string
  disabled?: boolean
  onCurrencyPress: () => void
}

export function MoneyFieldCurrency({
  currency,
  currencyError,
  disabled,
  onCurrencyPress,
}: MoneyFieldCurrencyProps) {
  return (
    <Field
      data-invalid={currencyError ? true : undefined}
      className="w-auto shrink-0 gap-1 *:w-auto"
    >
      <FieldLabel className="text-sm text-muted-foreground">Moneda</FieldLabel>
      <Button
        type="button"
        variant="outline"
        className="h-14 rounded-2xl px-3 text-base"
        disabled={disabled}
        onMouseDown={(event) => event.preventDefault()}
        onClick={onCurrencyPress}
      >
        <CurrencyTriggerLabel code={currency} />
      </Button>
      {currencyError ? <FieldError>{currencyError}</FieldError> : null}
    </Field>
  )
}
