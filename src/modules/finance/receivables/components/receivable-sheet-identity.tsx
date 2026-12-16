"use client"

import { HandshakeIcon, NotebookPenIcon, UserIcon } from "lucide-react"
import { Controller, type Control, type FieldErrors } from "react-hook-form"

import type { ReceivableFormValues } from "@/src/modules/finance/receivables/lib/receivable-form"
import {
  FINANCE_RECEIVABLE_STATUS_LABEL,
  FINANCE_RECEIVABLE_STATUSES,
} from "@/src/modules/finance/shared/types/entities.types"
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
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"

const STATUS_OPTIONS = FINANCE_RECEIVABLE_STATUSES.map((value) => ({
  value,
  label: FINANCE_RECEIVABLE_STATUS_LABEL[value],
}))

type ReceivableSheetIdentityProps = {
  control: Control<ReceivableFormValues>
  errors: FieldErrors<ReceivableFormValues>
  isEdit: boolean
}

export function ReceivableSheetIdentity({
  control,
  errors,
  isEdit,
}: ReceivableSheetIdentityProps) {
  return (
    <SummarySection title="Cobro" icon={HandshakeIcon}>
      <Controller
        control={control}
        name="debtorName"
        render={({ field }) => (
          <Field
            data-invalid={errors.debtorName ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="receivable-debtor"
              className="pl-2 text-sm text-muted-foreground"
            >
              Deudor
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <UserIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="receivable-debtor"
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
      {isEdit ? (
        <Controller
          control={control}
          name="status"
          render={({ field }) => (
            <Field className="gap-1">
              <FieldLabel>Estado</FieldLabel>
              <ToggleGroup
                value={[field.value]}
                onValueChange={(next) => {
                  if (next.length > 0) {
                    field.onChange(next[0])
                  }
                }}
                variant="outline"
                size="sm"
                aria-label="Estado"
              >
                {STATUS_OPTIONS.map((option) => (
                  <ToggleGroupItem
                    key={option.value}
                    value={option.value}
                    className="rounded-full"
                  >
                    {option.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <FieldDescription className="text-xs">
                Al marcar Pagado se completa el monto cobrado.
              </FieldDescription>
            </Field>
          )}
        />
      ) : null}
      <Controller
        control={control}
        name="description"
        render={({ field }) => (
          <Field
            data-invalid={errors.description ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="receivable-concept"
              className="pl-2 text-sm text-muted-foreground"
            >
              Concepto
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <NotebookPenIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="receivable-concept"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                aria-invalid={errors.description ? true : undefined}
              />
            </InputGroup>
            {errors.description?.message ? (
              <FieldError>{errors.description.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
    </SummarySection>
  )
}
