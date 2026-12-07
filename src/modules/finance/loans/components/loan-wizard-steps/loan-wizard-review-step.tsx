"use client"

import { CircleAlert, NotebookPenIcon } from "lucide-react"
import { Controller } from "react-hook-form"

import { LoanWizardReviewPlan } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-review-plan"
import type { LoanWizardStepForm } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-step-form"
import type { LoanWizardValues } from "@/src/modules/finance/loans/lib/loan-form"
import type { LoanPlan } from "@/src/modules/finance/loans/lib/loan-wizard"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

export function LoanWizardReviewStep({
  control,
  errors,
  values,
  plan,
  display,
}: LoanWizardStepForm & {
  values: LoanWizardValues
  plan: LoanPlan
  display: FinanceMoneyDisplay
}) {
  const money = { ...display, currency: values.currency }
  return (
    <>
      <LoanWizardReviewPlan plan={plan} values={values} money={money} />

      <SummarySection
        title="Detalles opcionales"
        icon={CircleAlert}
        collapsible
      >
        <Controller
          control={control}
          name="notes"
          render={({ field }) => (
            <Field
              data-invalid={errors.notes ? true : undefined}
              className="gap-0.5"
            >
              <FieldLabel
                htmlFor="wizard-notes"
                className="pl-2 text-sm text-muted-foreground"
              >
                Notas
              </FieldLabel>
              <InputGroup className="h-10 overflow-hidden px-1">
                <InputGroupAddon align="inline-start">
                  <NotebookPenIcon className="text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupInput
                  id="wizard-notes"
                  value={field.value}
                  onChange={(event) => field.onChange(event.target.value)}
                  onBlur={field.onBlur}
                  aria-invalid={errors.notes ? true : undefined}
                />
              </InputGroup>
              {errors.notes?.message ? (
                <FieldError>{errors.notes.message}</FieldError>
              ) : null}
            </Field>
          )}
        />
      </SummarySection>
    </>
  )
}
