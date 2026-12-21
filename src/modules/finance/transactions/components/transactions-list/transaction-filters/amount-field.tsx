"use client"

import { CoinsIcon } from "lucide-react"

import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

export function AmountField({
  id,
  label,
  value,
  invalid,
  onChange,
}: {
  id: string
  label: string
  value: string
  invalid: boolean
  onChange: (value: string) => void
}) {
  return (
    <Field data-invalid={invalid ? true : undefined} className="gap-1">
      <FieldLabel htmlFor={id} className="text-sm text-muted-foreground">
        {label}
      </FieldLabel>
      <InputGroup className="h-11 overflow-hidden px-1">
        <InputGroupAddon align="inline-start">
          <CoinsIcon className="text-muted-foreground" aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          id={id}
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid ? true : undefined}
        />
      </InputGroup>
    </Field>
  )
}
