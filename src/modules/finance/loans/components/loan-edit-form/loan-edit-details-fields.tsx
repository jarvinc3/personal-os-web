"use client"

import { CircleAlert, NotebookPenIcon, PercentIcon } from "lucide-react"
import { Controller } from "react-hook-form"
import type { Control, FieldErrors } from "react-hook-form"

import type { LoanFormValues } from "@/src/modules/finance/loans/lib/loan-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

export function LoanEditDetailsFields({
  control,
  errors,
}: {
  control: Control<LoanFormValues>
  errors: FieldErrors<LoanFormValues>
}) {
  return (
    <SummarySection
      title="Detalles opcionales"
      icon={CircleAlert}
      collapsible
      defaultOpen
    >
      <Controller
        control={control}
        name="interestRatePercent"
        render={({ field }) => (
          <div className="flex flex-col gap-1">
            <Field
              data-invalid={errors.interestRatePercent ? true : undefined}
              className="gap-0.5"
            >
              <FieldLabel
                htmlFor="loan-rate"
                className="pl-2 text-sm text-muted-foreground"
              >
                Tasa anual (%)
              </FieldLabel>
              <InputGroup className="h-10 overflow-hidden px-1">
                <InputGroupAddon align="inline-start">
                  <PercentIcon className="text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupInput
                  id="loan-rate"
                  value={field.value}
                  onChange={(event) => field.onChange(event.target.value)}
                  onBlur={field.onBlur}
                  placeholder="12"
                  aria-invalid={errors.interestRatePercent ? true : undefined}
                />
              </InputGroup>
              {errors.interestRatePercent?.message ? (
                <FieldError>{errors.interestRatePercent.message}</FieldError>
              ) : null}
            </Field>
            <FieldDescription className="text-xs">
              Vacío = sin tasa.
            </FieldDescription>
          </div>
        )}
      />
      <Controller
        control={control}
        name="notes"
        render={({ field }) => (
          <Field
            data-invalid={errors.notes ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="loan-notes"
              className="pl-2 text-sm text-muted-foreground"
            >
              Notas
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <NotebookPenIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="loan-notes"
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
  )
}
