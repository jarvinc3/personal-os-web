"use client"

import { SearchIcon } from "lucide-react"

import { Field } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

type PickerSearchFieldProps = {
  value: string
  onValueChange: (value: string) => void
  placeholder: string
  ariaLabel: string
}

/** Búsqueda fija arriba del cuerpo del picker, sobre la superficie del drawer. */
export function PickerSearchField({
  value,
  onValueChange,
  placeholder,
  ariaLabel,
}: PickerSearchFieldProps) {
  return (
    <div className="sticky -top-4 z-10 -mx-4 -mt-4 shrink-0 bg-popover px-4 pt-6 pb-2">
      <Field className="gap-0.5">
        <InputGroup className="h-10 min-h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <SearchIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={value}
            onChange={(event) => onValueChange(event.target.value)}
            placeholder={placeholder}
            aria-label={ariaLabel}
            autoComplete="off"
          />
        </InputGroup>
      </Field>
    </div>
  )
}
