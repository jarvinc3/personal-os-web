"use client"

import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"

export type FinanceToggleOption<T extends string> = {
  value: T
  label: string
}

type FinanceToggleFieldProps<T extends string> = {
  label: string
  options: readonly FinanceToggleOption<T>[]
  value: T
  onChange: (value: T) => void
  disabled?: boolean
  error?: string
}

export function FinanceToggleField<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
  error,
}: FinanceToggleFieldProps<T>) {
  return (
    <Field className="gap-1" data-invalid={error ? true : undefined}>
      <FieldLabel>{label}</FieldLabel>
      <ToggleGroup
        value={[value]}
        onValueChange={(next) => {
          if (next.length > 0) {
            onChange(next[0])
          }
        }}
        variant="outline"
        size="sm"
        aria-label={label}
        disabled={disabled}
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className="rounded-full"
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  )
}
