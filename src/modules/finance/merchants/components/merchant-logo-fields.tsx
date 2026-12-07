"use client"

import { ImagePlusIcon, Trash2Icon } from "lucide-react"
import type { UseFormSetValue } from "react-hook-form"

import { BrandPicker } from "@/src/modules/finance/shared/components/brand-picker"
import type { MerchantFormValues } from "@/src/modules/finance/merchants/lib/merchant-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Button } from "@/src/shared/components/ui/button"

export function MerchantLogoFields({
  isCreate,
  isPending,
  previewLogo,
  setValue,
}: {
  isCreate: boolean
  isPending: boolean
  previewLogo: string | null | undefined
  setValue: UseFormSetValue<MerchantFormValues>
}) {
  return (
    <SummarySection title="Logo" icon={ImagePlusIcon}>
      <BrandPicker
        onSelect={(brand) => {
          setValue("domain", brand.domain, { shouldDirty: true })
          setValue("removeLogo", false, { shouldDirty: true })
        }}
      />
      {!isCreate && previewLogo ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={() => {
            setValue("removeLogo", true, { shouldDirty: true })
            setValue("domain", null, { shouldDirty: true })
          }}
        >
          <Trash2Icon className="size-4 shrink-0" />
          Quitar logo
        </Button>
      ) : null}
    </SummarySection>
  )
}
