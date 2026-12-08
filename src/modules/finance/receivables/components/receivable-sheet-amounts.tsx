"use client"

import { WalletIcon } from "lucide-react"
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormTrigger,
} from "react-hook-form"

import type { ReceivableFormValues } from "@/src/modules/finance/receivables/lib/receivable-form"
import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { FieldDescription } from "@/src/shared/components/ui/field"

type ReceivableSheetAmountsProps = {
  control: Control<ReceivableFormValues>
  errors: FieldErrors<ReceivableFormValues>
  trigger: UseFormTrigger<ReceivableFormValues>
  currency: string
  isEdit: boolean
  onOpenCurrency: () => void
}

export function ReceivableSheetAmounts({
  control,
  errors,
  trigger,
  currency,
  isEdit,
  onOpenCurrency,
}: ReceivableSheetAmountsProps) {
  return (
    <SummarySection title="Montos" icon={WalletIcon}>
      <Controller
        control={control}
        name="amount"
        render={({ field }) => (
          <FinanceMoneyField
            calculatorKey="receivable-amount"
            label="Monto"
            amount={field.value}
            onAmountChange={field.onChange}
            onAmountCommit={(next) => {
              field.onChange(next)
              void trigger("amount")
            }}
            onAmountBlur={field.onBlur}
            amountError={errors.amount?.message}
            currency={currency}
            onCurrencyPress={onOpenCurrency}
          />
        )}
      />
      <Controller
        control={control}
        name="paidAmount"
        render={({ field }) => (
          <div className="flex flex-col gap-1">
            <FinanceMoneyField
              calculatorKey="receivable-collected"
              label="Cobrado"
              amount={field.value}
              onAmountChange={field.onChange}
              onAmountCommit={(next) => {
                field.onChange(next)
                void trigger("paidAmount")
              }}
              onAmountBlur={field.onBlur}
              amountError={errors.paidAmount?.message}
              currency={currency}
              disabled={isEdit}
            />
            <FieldDescription className="text-xs">
              {isEdit
                ? "Se actualiza al registrar cada cobro."
                : "No puede superar el monto. Cancelado admite cobro parcial."}
            </FieldDescription>
          </div>
        )}
      />
    </SummarySection>
  )
}
