"use client"

import { HandCoinsIcon, StoreIcon } from "lucide-react"
import { Controller, type Control, type FieldErrors } from "react-hook-form"

import type { MerchantFormValues } from "@/src/modules/finance/merchants/lib/merchant-form"
import type {
  FinanceMerchant,
  FinanceMerchantKind,
} from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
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
  kind = "MERCHANT",
  name,
  previewDomain,
  conflictMerchantId,
}: {
  control: Control<MerchantFormValues>
  errors: FieldErrors<MerchantFormValues>
  merchant: FinanceMerchant | null
  kind?: FinanceMerchantKind
  name: string
  previewDomain: string | null | undefined
  conflictMerchantId: string | null
}) {
  const isOrigin = kind === "ORIGIN"
  const entityLabel = isOrigin ? "Origen" : "Comercio"
  return (
    <SummarySection
      title={entityLabel}
      icon={isOrigin ? HandCoinsIcon : StoreIcon}
    >
      <div className="rounded-xl border border-border bg-muted/40 px-3 py-2.5">
        <p className="truncate text-sm font-medium">
          {name.trim() || entityLabel}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {previewDomain ?? merchant?.normalizedKey ?? "—"}
        </p>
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
