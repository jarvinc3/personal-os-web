"use client"

import { SearchIcon } from "lucide-react"

import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

type MerchantSearchFieldProps = {
  value: string
  onChange: (value: string) => void
}

export function MerchantSearchField({
  value,
  onChange,
}: MerchantSearchFieldProps) {
  return (
    <Field className="gap-0.5">
      <FieldLabel
        htmlFor="merchant-search"
        className="pl-2 text-sm text-muted-foreground"
      >
        Buscar
      </FieldLabel>
      <InputGroup className="h-10 overflow-hidden px-1">
        <InputGroupAddon align="inline-start">
          <SearchIcon className="text-muted-foreground" />
        </InputGroupAddon>
        <InputGroupInput
          id="merchant-search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Uber, Netflix…"
        />
      </InputGroup>
    </Field>
  )
}
