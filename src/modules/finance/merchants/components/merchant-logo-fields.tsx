"use client"

import { ImagePlusIcon } from "lucide-react"
import type { UseFormSetValue } from "react-hook-form"

import { BrandPicker } from "@/src/modules/finance/shared/components/brand-picker"
import { storedLogoFiles } from "@/src/modules/finance/shared/lib/catalog/entity-logo"
import type { FinanceMerchantKind } from "@/src/modules/finance/shared/types/entities.types"
import type { MerchantFormValues } from "@/src/modules/finance/merchants/lib/merchant-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { FileUploader } from "@/src/shared/components/forms/file-uploader"

const LOGO_MAX_SIZE_MB = 1

export function MerchantLogoFields({
  isCreate,
  kind = "MERCHANT",
  isUploading,
  name,
  previewLogo,
  setValue,
  onPickLogo,
}: {
  isCreate: boolean
  kind?: FinanceMerchantKind
  isUploading: boolean
  name: string
  previewLogo: string | null | undefined
  setValue: UseFormSetValue<MerchantFormValues>
  onPickLogo: (file: File) => Promise<void>
}) {
  const entityLabel = kind === "ORIGIN" ? "origen" : "comercio"
  function clearLogo(): void {
    setValue("removeLogo", true, { shouldDirty: true })
    setValue("domain", null, { shouldDirty: true })
  }

  return (
    <SummarySection title="Logo" icon={ImagePlusIcon}>
      <BrandPicker
        onSelect={(brand) => {
          setValue("domain", brand.domain, { shouldDirty: true })
          setValue("removeLogo", false, { shouldDirty: true })
        }}
      />
      {isCreate ? (
        <p className="text-xs text-muted-foreground">
          {`El logo propio se añade después, al editar el ${entityLabel}.`}
        </p>
      ) : (
        <FileUploader
          variant="avatar"
          label="Logo propio"
          maxSizeMB={LOGO_MAX_SIZE_MB}
          hint="PNG, JPG o WEBP · 1 MB"
          disabled={isUploading}
          storedFiles={storedLogoFiles({ logoUrl: previewLogo, name })}
          onRemoveStored={clearLogo}
          upload={onPickLogo}
        />
      )}
    </SummarySection>
  )
}
