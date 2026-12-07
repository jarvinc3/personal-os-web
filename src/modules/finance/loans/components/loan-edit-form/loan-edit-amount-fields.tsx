"use client"

import { WalletIcon } from "lucide-react"
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormTrigger,
} from "react-hook-form"

import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import type { LoanFormValues } from "@/src/modules/finance/loans/lib/loan-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"

type LoanEditAmountFieldsProps = {
  control: Control<LoanFormValues>
  errors: FieldErrors<LoanFormValues>
  trigger: UseFormTrigger<LoanFormValues>
  currency: string
  defaultCurrency: string
  openPicker: (picker: "currency") => void
}

export function LoanEditAmountFields({
  control,
  errors,
  trigger,
  currency,
  defaultCurrency,
  openPicker,
}: LoanEditAmountFieldsProps) {
  return (
    <SummarySection title="Montos" icon={WalletIcon}>
      <Controller
        control={control}
        name="originalAmount"
        render={({ field }) => (
          <FinanceMoneyField
            calculatorKey="loan-original-amount"
            label="Monto original"
            amount={field.value}
            onAmountChange={field.onChange}
            onAmountCommit={(next) => {
              field.onChange(next)
              void trigger("originalAmount")
            }}
            onAmountBlur={field.onBlur}
            amountError={errors.originalAmount?.message}
            currency={currency || defaultCurrency}
            onCurrencyPress={() => openPicker("currency")}
          />
        )}
      />
      <Controller
        control={control}
        name="currentBalance"
        render={({ field }) => (
          <FinanceMoneyField
            calculatorKey="loan-current-debt"
            label="Deuda actual"
            amount={field.value}
            onAmountChange={field.onChange}
            onAmountCommit={(next) => {
              field.onChange(next)
              void trigger("currentBalance")
            }}
            onAmountBlur={field.onBlur}
            amountError={errors.currentBalance?.message}
            currency={currency || defaultCurrency}
          />
        )}
      />
      <Controller
        control={control}
        name="installmentAmount"
        render={({ field }) => (
          <FinanceMoneyField
            calculatorKey="loan-installment"
            label="Cuota"
            amount={field.value}
            onAmountChange={field.onChange}
            onAmountCommit={(next) => {
              field.onChange(next)
              void trigger("installmentAmount")
            }}
            onAmountBlur={field.onBlur}
            amountError={errors.installmentAmount?.message}
            currency={currency || defaultCurrency}
          />
        )}
      />
    </SummarySection>
  )
}
