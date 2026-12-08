"use client"

import { ShapesIcon, UploadIcon, XIcon } from "lucide-react"
import { useRef } from "react"
import { Controller } from "react-hook-form"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import type {
  InstitutionFormFields,
  InstitutionIdentityFields,
  InstitutionLogoFields,
} from "@/src/modules/finance/institutions/types/institution-form.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { ColorPickerSwatch } from "@/src/shared/components/forms/color-picker"
import { Button } from "@/src/shared/components/ui/button"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import { Label } from "@/src/shared/components/ui/label"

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
  const fileInputRef = useRef<HTMLInputElement>(null)

  function pickLogo() {
    fileInputRef.current?.click()
  }

  function clearLogo() {
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
    logo.onClear()
  }

  return (
    <SummarySection title="Apariencia" icon={ShapesIcon}>
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">
          Logo propio
        </FieldLabel>
        <div className="flex items-center gap-3">
          <BrandLogo
            name={identity.name.trim() || "Institución"}
            logoUrl={logo.previewUrl}
            size={48}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full"
              onClick={pickLogo}
            >
              <UploadIcon className="size-4 shrink-0" />
              <span className="truncate">{logo.fileName ?? "Subir logo"}</span>
            </Button>
            <span className="text-xs text-muted-foreground">
              PNG, JPG o WEBP · 1 MB
            </span>
          </div>
          {logo.fileName ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Quitar logo"
              onClick={clearLogo}
            >
              <XIcon className="size-4" />
            </Button>
          ) : null}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={(event) => logo.onChange(event.target.files?.[0] ?? null)}
        />
      </Field>
      <Controller
        control={form.control}
        name="color"
        render={({ field }) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="institution-color">Color</Label>
            <ColorPickerSwatch
              id="institution-color"
              value={field.value}
              onChange={field.onChange}
            />
          </div>
        )}
      />
    </SummarySection>
  )
}
