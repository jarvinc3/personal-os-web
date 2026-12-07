"use client"

import {
  Controller,
  type FieldErrors,
  type UseFormTrigger,
} from "react-hook-form"
import type { Control } from "react-hook-form"

import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import type { AccountFormValues } from "@/src/modules/finance/catalog/lib/account-form"

export function AccountSheetOpeningBalance({
  control,
  errors,
  trigger,
  currency,
  onPickCurrency,
}: {
  control: Control<AccountFormValues>
  errors: FieldErrors<AccountFormValues>
  trigger: UseFormTrigger<AccountFormValues>
  currency: string
  onPickCurrency: () => void
}) {
  return (
    <Controller
      control={control}
      name="initialBalance"
      render={({ field }) => (
        <FinanceMoneyField
          calculatorKey="account-opening-balance"
          label="Saldo inicial"
          amount={field.value}
          onAmountChange={field.onChange}
          onAmountCommit={(next) => {
            field.onChange(next)
            void trigger("initialBalance")
          }}
          onAmountBlur={field.onBlur}
          amountError={errors.initialBalance?.message}
          currency={currency}
          onCurrencyPress={onPickCurrency}
        />
      )}
    />
  )
}
