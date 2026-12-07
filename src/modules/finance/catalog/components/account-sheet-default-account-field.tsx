"use client"

import { Star } from "lucide-react"
import { Controller, type Control } from "react-hook-form"

import type { AccountFormValues } from "@/src/modules/finance/catalog/lib/account-form"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldMedia,
  activeRowStyle,
} from "@/src/shared/components/ui/field"
import { Switch } from "@/src/shared/components/ui/switch"
import { getModule } from "@/src/shared/constants/module-registry"

const MODULE_ACCENT = getModule("finance").accent

export function AccountSheetDefaultAccountField({
  control,
}: {
  control: Control<AccountFormValues>
}) {
  return (
    <Controller
      control={control}
      name="isDefaultForInstitution"
      render={({ field }) => (
        <Field
          variant="card"
          orientation="horizontal"
          style={activeRowStyle(MODULE_ACCENT, field.value)}
        >
          <FieldMedia icon={Star} color={MODULE_ACCENT} />
          <FieldContent>
            <FieldLabel htmlFor={field.name}>Cuenta predeterminada</FieldLabel>
            <FieldDescription className="text-xs">
              Se usa cuando el correo del banco no trae dígitos de cuenta.
            </FieldDescription>
          </FieldContent>
          <Switch
            id={field.name}
            checked={field.value}
            onCheckedChange={field.onChange}
          />
        </Field>
      )}
    />
  )
}
