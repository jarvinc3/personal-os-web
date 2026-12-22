"use client"

import { useState } from "react"
import type { UseFormSetValue } from "react-hook-form"

import { BrandPicker } from "@/src/modules/finance/shared/components/brand-picker"
import { storedLogoFiles } from "@/src/modules/finance/shared/lib/catalog/entity-logo"
import type { FinanceMerchantKind } from "@/src/modules/finance/shared/types/entities.types"
import type { MerchantFormValues } from "@/src/modules/finance/merchants/lib/merchant-form"
import {
  FileUploader,
  type FileUploaderEntry,
} from "@/src/shared/components/forms/file-uploader"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"

const LOGO_MAX_SIZE_MB = 1

export function MerchantLogoFields({
  isCreate,
  kind = "MERCHANT",
  isUploading,
  name,
  storedLogoUrl,
  setValue,
  onPickLogo,
  onPendingLogoFileChange,
  onClearLogoSelection,
}: {
  isCreate: boolean
  kind?: FinanceMerchantKind
  isUploading: boolean
  name: string
  /** Logo ya guardado o de marca; no incluye el archivo elegido sin subir. */
  storedLogoUrl: string | null | undefined
  setValue: UseFormSetValue<MerchantFormValues>
  onPickLogo: (file: File) => Promise<void>
  onPendingLogoFileChange: (file: File | null) => void
  onClearLogoSelection: () => void
}) {
  const isOrigin = kind === "ORIGIN"
  const [uploaderKey, setUploaderKey] = useState(0)

  function clearLogo(): void {
    setValue("removeLogo", true, { shouldDirty: true })
    setValue("domain", null, { shouldDirty: true })
    onClearLogoSelection()
  }

  function handleEntriesChange(entries: readonly FileUploaderEntry[]): void {
    const file = entries.find((entry) => entry.file !== null)?.file ?? null
    if (file) {
      setValue("domain", null, { shouldDirty: true })
      setValue("removeLogo", false, { shouldDirty: true })
    }
    onPendingLogoFileChange(file)
  }

  return (
    <div className="flex flex-col gap-2">
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">Logo</FieldLabel>
        <BrandPicker
          placeholder={
            isOrigin ? "Buscar marca o entidad" : "Buscar banco o marca"
          }
          onSelect={(brand) => {
            setValue("domain", brand.domain, { shouldDirty: true })
            setValue("removeLogo", false, { shouldDirty: true })
            onClearLogoSelection()
            setUploaderKey((current) => current + 1)
          }}
        />
      </Field>
      <FileUploader
        key={uploaderKey}
        variant="avatar"
        label="Logo propio"
        maxSizeMB={LOGO_MAX_SIZE_MB}
        hint="PNG, JPG o WEBP · 1 MB"
        disabled={isUploading}
        storedFiles={storedLogoFiles({ logoUrl: storedLogoUrl, name })}
        onRemoveStored={clearLogo}
        upload={isCreate ? undefined : onPickLogo}
        onChange={isCreate ? handleEntriesChange : undefined}
      />
    </div>
  )
}
