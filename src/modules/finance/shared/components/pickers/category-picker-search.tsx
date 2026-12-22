"use client"

import { PickerSearchField } from "@/src/modules/finance/shared/components/pickers/shared/picker-search-field"

type CategoryPickerSearchProps = {
  search: string
  onSearchChange: (value: string) => void
}

export function CategoryPickerSearch({
  search,
  onSearchChange,
}: CategoryPickerSearchProps) {
  return (
    <PickerSearchField
      value={search}
      onValueChange={onSearchChange}
      placeholder="Buscar categoría"
      ariaLabel="Buscar categoría"
    />
  )
}
