"use client"

import { Building2Icon } from "lucide-react"
import { Controller } from "react-hook-form"

import { InstitutionTextField } from "@/src/modules/finance/institutions/components/institution-text-field"
import { InstitutionTypePicker } from "@/src/modules/finance/institutions/components/institution-type-picker"
import type {
  InstitutionFormFields,
  InstitutionIdentityFields,
} from "@/src/modules/finance/institutions/types/institution-form.types"
import { CountryTrigger } from "@/src/modules/finance/shared/components/pickers/country-picker"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"

type InstitutionIdentitySectionProps = {
  form: InstitutionFormFields
  identity: InstitutionIdentityFields
  onOpenCountry: () => void
}

export function InstitutionIdentitySection({
  form,
  identity,
  onOpenCountry,
}: InstitutionIdentitySectionProps) {
  const { control, errors } = form

  return (
    <SummarySection title="Datos" icon={Building2Icon}>
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <InstitutionTextField
            id="institution-name"
            label="Nombre"
            value={field.value}
            icon={Building2Icon}
            error={errors.name?.message}
            placeholder="Banreservas"
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">País</FieldLabel>
        <CountryTrigger country={identity.country} onClick={onOpenCountry} />
        {errors.country?.message ? (
          <FieldError>{errors.country.message}</FieldError>
        ) : null}
      </Field>
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">Tipo</FieldLabel>
        <InstitutionTypePicker
          value={identity.type}
          onSelect={form.onSelectType}
        />
      </Field>
    </SummarySection>
  )
}
