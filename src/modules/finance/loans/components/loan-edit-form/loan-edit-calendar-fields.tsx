"use client"

import { CalendarIcon, HashIcon } from "lucide-react"
import { Controller } from "react-hook-form"
import type { Control, FieldErrors } from "react-hook-form"

import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import {
  FinanceToggleField,
  type FinanceToggleOption,
} from "@/src/modules/finance/shared/components/forms/toggle-field"
import {
  FINANCE_INSTALLMENT_FREQ_LABEL,
  FINANCE_INSTALLMENT_FREQS,
  type FinanceInstallmentFreq,
} from "@/src/modules/finance/shared/types/entities.types"
import type { LoanFormValues } from "@/src/modules/finance/loans/lib/loan-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

const FREQ_OPTIONS: FinanceToggleOption<FinanceInstallmentFreq>[] =
  FINANCE_INSTALLMENT_FREQS.map((value) => ({
    value,
    label: FINANCE_INSTALLMENT_FREQ_LABEL[value],
  }))

export function LoanEditCalendarFields({
  control,
  errors,
}: {
  control: Control<LoanFormValues>
  errors: FieldErrors<LoanFormValues>
}) {
  return (
    <SummarySection title="Calendario" icon={CalendarIcon}>
      <Controller
        control={control}
        name="installmentFreq"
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
        name="totalInstallments"
        render={({ field }) => (
          <Field
            data-invalid={errors.totalInstallments ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="loan-total-installments"
              className="pl-2 text-sm text-muted-foreground"
            >
              Cuotas totales
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <HashIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="loan-total-installments"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                aria-invalid={errors.totalInstallments ? true : undefined}
              />
            </InputGroup>
            {errors.totalInstallments?.message ? (
              <FieldError>{errors.totalInstallments.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
      <Controller
        control={control}
        name="paidInstallments"
        render={({ field }) => (
          <Field
            data-invalid={errors.paidInstallments ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="loan-paid-installments"
              className="pl-2 text-sm text-muted-foreground"
            >
              Cuotas pagadas
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <HashIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="loan-paid-installments"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                aria-invalid={errors.paidInstallments ? true : undefined}
              />
            </InputGroup>
            {errors.paidInstallments?.message ? (
              <FieldError>{errors.paidInstallments.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
      <Controller
        control={control}
        name="nextDueDate"
        render={({ field }) => (
          <FinanceDateField
            label="Próximo vencimiento"
            value={field.value}
            onChange={field.onChange}
            error={errors.nextDueDate?.message}
          />
        )}
      />
    </SummarySection>
  )
}
