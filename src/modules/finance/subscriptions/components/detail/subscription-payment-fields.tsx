"use client"

import { HandCoinsIcon } from "lucide-react"
import { Controller } from "react-hook-form"

import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import type { SubscriptionPaymentForm } from "@/src/modules/finance/subscriptions/hooks/use-subscription-payment-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"

type SubscriptionPaymentFieldsProps = {
  form: SubscriptionPaymentForm
  currency: string
}

export function SubscriptionPaymentFields({
  form,
  currency,
}: SubscriptionPaymentFieldsProps) {
  return (
    <SummarySection title="Pago" icon={HandCoinsIcon}>
      <Controller
        control={form.control}
        name="amount"
        render={({ field }) => (
          <FinanceMoneyField
            calculatorKey="subscription-payment-amount"
            amount={field.value}
            onAmountChange={field.onChange}
            onAmountCommit={field.onChange}
            amountError={form.errors.amount?.message}
            currency={currency}
            disabled={form.saving}
            entryMode={form.amountEntry}
            onEntryModeChange={form.setAmountEntry}
          />
        )}
      />
      <Controller
        control={form.control}
        name="paidAt"
        render={({ field }) => (
          <FinanceDateField
            label="Fecha del pago"
            value={field.value}
            onChange={field.onChange}
            error={form.errors.paidAt?.message}
          />
        )}
      />
    </SummarySection>
  )
}
