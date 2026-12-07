"use client"

import { PercentIcon, WalletIcon } from "lucide-react"
import { Controller, type UseFormTrigger } from "react-hook-form"

import {
  FinanceToggleField,
  type FinanceToggleOption,
} from "@/src/modules/finance/shared/components/forms/toggle-field"
import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import {
  FINANCE_INSTALLMENT_FREQ_LABEL,
  FINANCE_INSTALLMENT_FREQS,
} from "@/src/modules/finance/shared/types/entities.types"
import type { LoanWizardStepForm } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-step-form"
import {
  LOAN_WIZARD_TERMS,
  type LoanWizardValues,
} from "@/src/modules/finance/loans/lib/loan-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

const TERM_OPTIONS = LOAN_WIZARD_TERMS.map((term) => ({
  value: String(term),
  label: `${term}m`,
}))

const FREQ_OPTIONS = FINANCE_INSTALLMENT_FREQS.map((value) => ({
  value,
  label: FINANCE_INSTALLMENT_FREQ_LABEL[value],
}))

const KNOWN_OPTIONS: FinanceToggleOption<"RATE" | "INSTALLMENT">[] = [
  { value: "RATE", label: "Tasa" },
  { value: "INSTALLMENT", label: "Cuota" },
]

export function LoanWizardAmountFields({
  control,
  errors,
  trigger,
  currency,
  known,
  onPickCurrency,
}: LoanWizardStepForm & {
  trigger: UseFormTrigger<LoanWizardValues>
  currency: string
  known: LoanWizardValues["known"]
  onPickCurrency: () => void
}) {
  return (
    <SummarySection title="Importe" icon={WalletIcon}>
      <LoanWizardPrincipalField
        control={control}
        errors={errors}
        trigger={trigger}
        currency={currency}
        onPickCurrency={onPickCurrency}
      />
      <LoanWizardTermFields control={control} errors={errors} />
      <LoanWizardKnownFields
        control={control}
        errors={errors}
        trigger={trigger}
        currency={currency}
        known={known}
      />
    </SummarySection>
  )
}

function LoanWizardPrincipalField({
  control,
  errors,
  trigger,
  currency,
  onPickCurrency,
}: LoanWizardStepForm & {
  trigger: UseFormTrigger<LoanWizardValues>
  currency: string
  onPickCurrency: () => void
}) {
  return (
    <Controller
      control={control}
      name="amount"
      render={({ field }) => (
        <FinanceMoneyField
          calculatorKey="loan-wizard-principal"
          label="¿Cuánto te prestaron?"
          amount={field.value}
          onAmountChange={field.onChange}
          onAmountCommit={(next) => {
            field.onChange(next)
            void trigger("amount")
          }}
          onAmountBlur={field.onBlur}
          amountError={errors.amount?.message}
          currency={currency}
          onCurrencyPress={onPickCurrency}
        />
      )}
    />
  )
}

function LoanWizardTermFields({ control }: LoanWizardStepForm) {
  return (
    <>
      <Controller
        control={control}
        name="freq"
        render={({ field }) => (
          <FinanceToggleField
            label="Frecuencia"
            options={FREQ_OPTIONS}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="periods"
        render={({ field }) => (
          <FinanceToggleField
            label="Plazo"
            options={TERM_OPTIONS}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
    </>
  )
}

function LoanWizardKnownFields({
  control,
  errors,
  trigger,
  currency,
  known,
}: LoanWizardStepForm & {
  trigger: UseFormTrigger<LoanWizardValues>
  currency: string
  known: LoanWizardValues["known"]
}) {
  return (
    <>
      <Controller
        control={control}
        name="known"
        render={({ field }) => (
          <FinanceToggleField
            label="Conoces"
            options={KNOWN_OPTIONS}
            value={field.value ?? "RATE"}
            onChange={field.onChange}
          />
        )}
      />
      {known === "RATE" ? (
        <Controller
          control={control}
          name="ratePercent"
          render={({ field }) => (
            <Field
              data-invalid={errors.ratePercent ? true : undefined}
              className="gap-0.5"
            >
              <FieldLabel
                htmlFor="wizard-rate"
                className="pl-2 text-sm text-muted-foreground"
              >
                Tasa anual (%)
              </FieldLabel>
              <InputGroup className="h-10 overflow-hidden px-1">
                <InputGroupAddon align="inline-start">
                  <PercentIcon className="text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupInput
                  id="wizard-rate"
                  value={field.value}
                  onChange={(event) => field.onChange(event.target.value)}
                  onBlur={field.onBlur}
                  placeholder="14.5"
                  aria-invalid={errors.ratePercent ? true : undefined}
                />
              </InputGroup>
              {errors.ratePercent?.message ? (
                <FieldError>{errors.ratePercent.message}</FieldError>
              ) : null}
            </Field>
          )}
        />
      ) : (
        <Controller
          control={control}
          name="installment"
          render={({ field }) => (
            <FinanceMoneyField
              calculatorKey="loan-wizard-installment"
              label="Cuota"
              amount={field.value}
              onAmountChange={field.onChange}
              onAmountCommit={(next) => {
                field.onChange(next)
                void trigger("installment")
              }}
              onAmountBlur={field.onBlur}
              amountError={errors.installment?.message}
              currency={currency}
            />
          )}
        />
      )}
    </>
  )
}
