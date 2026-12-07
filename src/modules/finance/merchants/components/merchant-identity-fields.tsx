"use client"

import { ImagePlusIcon, StoreIcon } from "lucide-react"
import type { RefObject } from "react"
import { Controller, type Control, type FieldErrors } from "react-hook-form"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import type { MerchantFormValues } from "@/src/modules/finance/merchants/lib/merchant-form"
import type { FinanceMerchant } from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Button } from "@/src/shared/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { MerchantConflictAlert } from "@/src/modules/finance/merchants/components/merchant-conflict-alert"

export function MerchantIdentityFields({
  control,
  errors,
  merchant,
  isCreate,
  isPending,
  name,
  previewLogo,
  previewDomain,
  conflictMerchantId,
  fileInputRef,
  onPickLogo,
}: {
  control: Control<MerchantFormValues>
  errors: FieldErrors<MerchantFormValues>
  merchant: FinanceMerchant | null
  isCreate: boolean
  isPending: boolean
  name: string
  previewLogo: string | null | undefined
  previewDomain: string | null | undefined
  conflictMerchantId: string | null
  fileInputRef: RefObject<HTMLInputElement | null>
  onPickLogo: (file: File | undefined) => void
}) {
  return (
    <SummarySection title="Comercio" icon={StoreIcon}>
      <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 px-3 py-2.5">
        <BrandLogo
          name={name.trim() || merchant?.name || "Comercio"}
          logoUrl={previewLogo}
          size={40}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">
            {name.trim() || "Comercio"}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {previewDomain ?? merchant?.normalizedKey ?? "—"}
          </p>
        </div>
        {isCreate ? null : (
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlusIcon className="size-4 shrink-0" />
              Imagen
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(event) => {
                void onPickLogo(event.target.files?.[0])
                event.target.value = ""
              }}
            />
          </>
        )}
      </div>

      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <Field
            data-invalid={errors.name ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="merchant-name"
              className="pl-2 text-sm text-muted-foreground"
            >
              Nombre
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <StoreIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="merchant-name"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                aria-invalid={errors.name ? true : undefined}
              />
            </InputGroup>
            {errors.name?.message ? (
              <FieldError>{errors.name.message}</FieldError>
            ) : null}
          </Field>
        )}
      />

      {conflictMerchantId ? (
        <MerchantConflictAlert merchantId={conflictMerchantId} />
      ) : null}
    </SummarySection>
  )
}
