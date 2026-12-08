"use client"

import { SearchIcon } from "lucide-react"

import { Field } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

type CurrencyPickerSearchProps = {
  search: string
  onSearchChange: (value: string) => void
}

export function CurrencyPickerSearch({
  search,
  onSearchChange,
}: CurrencyPickerSearchProps) {
  return (
    <div className="sticky top-0 z-10 shrink-0 bg-background">
      <Field className="gap-0.5">
        <InputGroup className="h-10 min-h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <SearchIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar por código o nombre"
            aria-label="Buscar moneda"
            autoComplete="off"
          />
        </InputGroup>
      </Field>
    </div>
  )
}
