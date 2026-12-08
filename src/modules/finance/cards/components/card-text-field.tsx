"use client"

import type { LucideIcon } from "lucide-react"

import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

type CardTextFieldProps = {
  id: string
  label: string
  placeholder: string
  icon: LucideIcon
  value: string
  error: string | undefined
  onChange: (value: string) => void
  onBlur: () => void
}

export function CardTextField({
  id,
  label,
  placeholder,
  icon: Icon,
  value,
  error,
  onChange,
  onBlur,
}: CardTextFieldProps) {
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
