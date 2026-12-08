"use client"

import type { LucideIcon } from "lucide-react"

import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

type InstitutionTextFieldProps = {
  id: string
  label: string
  value: string
  icon: LucideIcon
  error?: string
  placeholder?: string
  onChange: (value: string) => void
  onBlur: () => void
}

export function InstitutionTextField({
  id,
  label,
  value,
  icon: Icon,
  error,
  placeholder,
  onChange,
  onBlur,
}: InstitutionTextFieldProps) {
  return (
    <Field data-invalid={error ? true : undefined} className="gap-0.5">
      <FieldLabel htmlFor={id} className="pl-2 text-sm text-muted-foreground">
        {label}
      </FieldLabel>
      <InputGroup className="h-10 overflow-hidden px-1">
        <InputGroupAddon align="inline-start">
          <Icon className="text-muted-foreground" />
        </InputGroupAddon>
        <InputGroupInput
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
        />
      </InputGroup>
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  )
}
