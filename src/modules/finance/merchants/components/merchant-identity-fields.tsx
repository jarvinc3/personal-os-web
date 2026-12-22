"use client"

import { HandCoinsIcon, StoreIcon } from "lucide-react"
import { Controller, type Control, type FieldErrors } from "react-hook-form"

import type { MerchantFormValues } from "@/src/modules/finance/merchants/lib/merchant-form"
import type { FinanceMerchantKind } from "@/src/modules/finance/shared/types/entities.types"
import { MerchantConflictAlert } from "@/src/modules/finance/merchants/components/merchant-conflict-alert"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

export function MerchantIdentityFields({
  control,
  errors,
  kind = "MERCHANT",
  conflictMerchantId,
}: {
  control: Control<MerchantFormValues>
  errors: FieldErrors<MerchantFormValues>
  kind?: FinanceMerchantKind
  conflictMerchantId: string | null
}) {
  const isOrigin = kind === "ORIGIN"
  const NameIcon = isOrigin ? HandCoinsIcon : StoreIcon

  return (
    <>
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <Field
            data-invalid={errors.name ? true : undefined}
            className="gap-1"
          >
            <FieldLabel
              htmlFor="merchant-name"
              className="text-sm text-muted-foreground"
            >
              Nombre
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <NameIcon className="text-muted-foreground" aria-hidden />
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
        <MerchantConflictAlert merchantId={conflictMerchantId} kind={kind} />
      ) : null}
    </>
  )
}
