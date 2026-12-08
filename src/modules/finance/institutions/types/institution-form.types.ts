import type { Control, FieldErrors } from "react-hook-form"

import type { FinanceInstitutionType } from "@/src/modules/finance/shared/constants/catalog"
import type { InstitutionFormValues } from "@/src/modules/finance/institutions/lib/institution-form"

export type InstitutionFormFields = {
  control: Control<InstitutionFormValues>
  errors: FieldErrors<InstitutionFormValues>
  onSelectType: (type: FinanceInstitutionType) => void
}

export type InstitutionIdentityFields = {
  name: string
  country: string
  type: FinanceInstitutionType
}

export type InstitutionLogoFields = {
  previewUrl: string | null
  fileName: string | null
  onChange: (file: File | null) => void
  onClear: () => void
}
