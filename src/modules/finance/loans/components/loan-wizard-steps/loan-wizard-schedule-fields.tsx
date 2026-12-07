"use client"

import { CalendarIcon } from "lucide-react"
import { Controller } from "react-hook-form"

import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import {
  FinanceToggleField,
  type FinanceToggleOption,
} from "@/src/modules/finance/shared/components/forms/toggle-field"
import type { LoanWizardStepForm } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-step-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"

const RATE_TYPE_OPTIONS: FinanceToggleOption<"FIXED" | "VARIABLE">[] = [
  { value: "FIXED", label: "Fija" },
  { value: "VARIABLE", label: "Variable" },
]

export function LoanWizardScheduleFields({
  control,
  errors,
  currency,
}: LoanWizardStepForm & {
  currency: string
}) {
  return (
    <>
      <SummarySection title="Calendario" icon={CalendarIcon}>
        <Controller
          control={control}
          name="disbursementDate"
          render={({ field }) => (
            <FinanceDateField
              label="Desembolso"
              value={field.value}
              onChange={field.onChange}
              error={errors.disbursementDate?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="rateType"
          render={({ field }) => (
            <FinanceToggleField
              label="Tipo de tasa"
              options={RATE_TYPE_OPTIONS}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <Controller
          control={control}
          name="insuranceAmount"
          render={({ field }) => (
            <FinanceMoneyField
              calculatorKey="loan-wizard-insurance"
              label="Seguro mensual (opcional)"
              amount={field.value}
              onAmountChange={field.onChange}
              onAmountCommit={(next) => field.onChange(next)}
              onAmountBlur={field.onBlur}
              amountError={errors.insuranceAmount?.message}
              currency={currency}
            />
          )}
        />
      </SummarySection>
    </>
  )
}
