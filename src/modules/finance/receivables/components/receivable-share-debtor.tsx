"use client"

import { UserIcon } from "lucide-react"
import { Controller, type Control, type FieldErrors } from "react-hook-form"

import type { ReceivableShareFormValues } from "@/src/modules/finance/receivables/lib/receivable-share"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

type ReceivableShareDebtorProps = {
  control: Control<ReceivableShareFormValues>
  errors: FieldErrors<ReceivableShareFormValues>
}

export function ReceivableShareDebtor({
  control,
  errors,
}: ReceivableShareDebtorProps) {
  return (
    <SummarySection title="Deudor" icon={UserIcon}>
      <Controller
        control={control}
        name="debtorName"
        render={({ field }) => (
          <Field
            data-invalid={errors.debtorName ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="share-debtor-name"
              className="pl-2 text-sm text-muted-foreground"
            >
              Nombre del deudor
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <UserIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="share-debtor-name"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                aria-invalid={errors.debtorName ? true : undefined}
              />
            </InputGroup>
            {errors.debtorName?.message ? (
              <FieldError>{errors.debtorName.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
    </SummarySection>
  )
}
