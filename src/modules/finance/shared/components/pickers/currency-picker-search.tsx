"use client"

import { PickerSearchField } from "@/src/modules/finance/shared/components/pickers/shared/picker-search-field"

type CurrencyPickerSearchProps = {
  search: string
  onSearchChange: (value: string) => void
}

export function CurrencyPickerSearch({
  search,
  onSearchChange,
}: CurrencyPickerSearchProps) {
  return (
    <PickerSearchField
      value={search}
      onValueChange={onSearchChange}
      placeholder="Buscar por código o nombre"
      ariaLabel="Buscar moneda"
    />
  )
}
