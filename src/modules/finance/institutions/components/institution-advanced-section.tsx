"use client"

import { Building2Icon, SearchIcon } from "lucide-react"
import { Controller } from "react-hook-form"

import { InstitutionTextField } from "@/src/modules/finance/institutions/components/institution-text-field"
import type { InstitutionFormFields } from "@/src/modules/finance/institutions/types/institution-form.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"

type InstitutionAdvancedSectionProps = {
  form: InstitutionFormFields
}

export function InstitutionAdvancedSection({
  form,
}: InstitutionAdvancedSectionProps) {
  const { control, errors } = form

  return (
    <SummarySection title="Avanzado" icon={SearchIcon} collapsible>
      <Controller
        control={control}
        name="domain"
        render={({ field }) => (
          <InstitutionTextField
            id="institution-domain"
            label="Sitio web"
            value={field.value}
            icon={SearchIcon}
            error={errors.domain?.message}
            placeholder="bhd.com.do"
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <Controller
        control={control}
        name="shortName"
        render={({ field }) => (
          <InstitutionTextField
            id="institution-short-name"
            label="Nombre corto"
            value={field.value}
            icon={Building2Icon}
            error={errors.shortName?.message}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
    </SummarySection>
  )
}
