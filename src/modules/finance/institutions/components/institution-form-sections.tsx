"use client"

import { InstitutionAdvancedSection } from "@/src/modules/finance/institutions/components/institution-advanced-section"
import { InstitutionAppearanceSection } from "@/src/modules/finance/institutions/components/institution-appearance-section"
import { InstitutionIdentitySection } from "@/src/modules/finance/institutions/components/institution-identity-section"
import type {
  InstitutionFormFields,
  InstitutionIdentityFields,
  InstitutionLogoFields,
} from "@/src/modules/finance/institutions/types/institution-form.types"

type InstitutionFormSectionsProps = {
  form: InstitutionFormFields
  identity: InstitutionIdentityFields
  logo: InstitutionLogoFields
  onOpenCountry: () => void
}

export function InstitutionFormSections({
  form,
  identity,
  logo,
  onOpenCountry,
}: InstitutionFormSectionsProps) {
  return (
    <>
      <InstitutionIdentitySection
        form={form}
        identity={identity}
        onOpenCountry={onOpenCountry}
      />
      <InstitutionAppearanceSection
        form={form}
        identity={identity}
        logo={logo}
      />
      <InstitutionAdvancedSection form={form} />
    </>
  )
}
