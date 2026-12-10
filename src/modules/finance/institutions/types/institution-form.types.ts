import type { Control, FieldErrors } from "react-hook-form"

import type { FinanceInstitutionType } from "@/src/modules/finance/shared/constants/catalog"
import type { FileUploaderStoredFile } from "@/src/shared/components/forms/file-uploader"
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
  /** El logo que ya tiene la institución o el de su dominio, si lo hay. */
  storedLogo: readonly FileUploaderStoredFile[]
  onChange: (file: File | null) => void
}
