"use client"

import { SearchIcon } from "lucide-react"

import { Field } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

type CategoryPickerSearchProps = {
  search: string
  onSearchChange: (value: string) => void
}

export function CategoryPickerSearch({
  search,
  onSearchChange,
}: CategoryPickerSearchProps) {
  return (
    <div className="sticky -top-5 z-10 bg-background pt-3 pb-1">
      <Field className="gap-0.5">
        <InputGroup className="h-10 min-h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <SearchIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar categoría"
            aria-label="Buscar categoría"
            autoComplete="off"
          />
        </InputGroup>
      </Field>
    </div>
  )
}
