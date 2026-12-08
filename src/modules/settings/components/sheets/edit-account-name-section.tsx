"use client"

import type { EditAccountFormValues } from "@/src/modules/settings/lib/account/edit-account-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldError } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { Contact, UserIcon } from "lucide-react"
import {
  Controller,
  type Control,
  type FieldError as RhfFieldError,
} from "react-hook-form"

type EditAccountNameSectionProps = {
  control: Control<EditAccountFormValues>
  nameError?: RhfFieldError
  email: string
  pending: boolean
}

export function EditAccountNameSection({
  control,
  nameError,
  email,
  pending,
}: EditAccountNameSectionProps) {
  return (
    <SummarySection title="Nombre completo" icon={Contact}>
      <Controller
        control={control}
        name="fullName"
        render={({ field }) => (
          <Field
            data-invalid={nameError ? true : undefined}
            data-disabled={pending ? true : undefined}
            className="gap-0.5"
          >
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <UserIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                autoComplete="name"
                aria-label="Nombre completo"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                disabled={pending}
                aria-invalid={nameError ? true : undefined}
              />
            </InputGroup>
            {nameError?.message ? (
              <FieldError>{nameError.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
      <div className="rounded-xl bg-muted px-4 py-3">
        <p className="text-xs text-muted-foreground">Correo</p>
        <p className="mt-1 text-sm text-muted-foreground">{email}</p>
      </div>
    </SummarySection>
  )
}
