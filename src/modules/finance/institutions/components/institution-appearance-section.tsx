"use client"

import { ShapesIcon } from "lucide-react"
import { Controller } from "react-hook-form"

import type {
  InstitutionFormFields,
  InstitutionIdentityFields,
  InstitutionLogoFields,
} from "@/src/modules/finance/institutions/types/institution-form.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { ColorPickerSwatch } from "@/src/shared/components/forms/color-picker"
import {
  FileUploader,
  selectedFile,
} from "@/src/shared/components/forms/file-uploader"
import { Label } from "@/src/shared/components/ui/label"

const LOGO_MAX_SIZE_MB = 1

type InstitutionAppearanceSectionProps = {
  form: InstitutionFormFields
  identity: InstitutionIdentityFields
  logo: InstitutionLogoFields
}

export function InstitutionAppearanceSection({
  form,
  identity,
  logo,
}: InstitutionAppearanceSectionProps) {
  return (
    <SummarySection title="Apariencia" icon={ShapesIcon}>
      <FileUploader
        variant="avatar"
        label="Logo propio"
        maxSizeMB={LOGO_MAX_SIZE_MB}
        hint="PNG, JPG o WEBP · 1 MB"
        storedFiles={logo.storedLogo}
        onChange={(entries) => logo.onChange(selectedFile(entries))}
      />
      <Controller
        control={form.control}
        name="color"
        render={({ field }) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="institution-color">Color</Label>
            <ColorPickerSwatch
              id="institution-color"
              variant="input"
              value={field.value}
              onChange={field.onChange}
            />
          </div>
        )}
      />
    </SummarySection>
  )
}
