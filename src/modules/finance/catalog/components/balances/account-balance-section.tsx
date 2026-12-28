"use client"

import { ScaleIcon } from "lucide-react"
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormTrigger,
} from "react-hook-form"

import { AccountBalancePerformanceField } from "@/src/modules/finance/catalog/components/balances/account-balance-performance-field"
import {
  accountBalanceInvestmentOption,
  type AccountBalanceFormValues,
} from "@/src/modules/finance/catalog/lib/account-balance-form"
import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { FieldDescription } from "@/src/shared/components/ui/field"

type AccountBalanceSectionProps = {
  control: Control<AccountBalanceFormValues>
  errors: FieldErrors<AccountBalanceFormValues>
  trigger: UseFormTrigger<AccountBalanceFormValues>
  account: FinanceAccount | null
  difference: number | null
  display: FinanceMoneyDisplay
}

export function AccountBalanceSection({
  control,
  errors,
  trigger,
  account,
  difference,
  display,
}: AccountBalanceSectionProps) {
  const moneyDisplay = {
    ...display,
    currency: account?.currency ?? display.currency,
  }
  const investmentOption = accountBalanceInvestmentOption(
    account?.type,
    difference
  )
  return (
    <SummarySection title="Saldo" icon={ScaleIcon}>
      <p className="px-1 text-sm text-muted-foreground">
        Saldo actual{" "}
        <span className="font-medium text-foreground tabular-nums">
          <Money value={account?.balance} display={moneyDisplay} />
        </span>
      </p>
      {difference !== null && difference !== 0 ? (
        <p className="px-1 text-sm text-muted-foreground">
          Ajuste{" "}
          <span className="font-medium text-foreground tabular-nums">
            <Money
              value={difference}
              display={{ ...moneyDisplay, leadingSign: true }}
            />
          </span>
        </p>
      ) : null}
      <Controller
        control={control}
        name="balance"
        render={({ field }) => (
          <FinanceMoneyField
            calculatorKey="account-balance-amount"
            label="Saldo nuevo"
            amount={field.value}
            onAmountChange={field.onChange}
            onAmountCommit={(next) => {
              field.onChange(next)
              void trigger("balance")
            }}
            onAmountBlur={field.onBlur}
            amountError={errors.balance?.message}
            currency={account?.currency ?? display.currency}
          />
        )}
      />
      <FieldDescription className="text-xs">
        No cuenta como ingreso ni gasto.
      </FieldDescription>
      {investmentOption ? (
        <Controller
          control={control}
          name="isReturnOrLoss"
          render={({ field }) => (
            <AccountBalancePerformanceField
              option={investmentOption}
              checked={field.value === true}
              onCheckedChange={field.onChange}
            />
          )}
        />
      ) : null}
    </SummarySection>
  )
}
