"use client"

import { Controller, type Control } from "react-hook-form"

import { CategoryCard } from "@/src/modules/finance/shared/components/category-card"
import type { CategoryFormValues } from "@/src/modules/finance/catalog/lib/category-form"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"

export function CategorySheetTypeField({
  control,
  typeOptions,
  typeLocked,
  isEdit,
  isSystem,
  name,
  icon,
  color,
}: {
  control: Control<CategoryFormValues>
  typeOptions: { value: CategoryFormValues["type"]; label: string }[]
  typeLocked: boolean
  isEdit: boolean
  isSystem: boolean
  name: string
  icon: string
  color: string
}) {
  return (
    <>
      <Controller
        control={control}
        name="type"
        render={({ field }) => (
          <ToggleGroup
            value={[field.value]}
            onValueChange={(next) => {
              if (next.length > 0) {
                field.onChange(next[0])
              }
            }}
            variant="outline"
            size="lg"
            disabled={typeLocked}
            className="w-full"
          >
            {typeOptions.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className="h-11 flex-1 rounded-full text-base"
              >
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
      />
      {isEdit && !isSystem ? (
        <p className="text-xs text-muted-foreground">
          El tipo no cambia: los movimientos ya registrados lo usan.
        </p>
      ) : null}

      <CategoryCard
        name={name}
        icon={icon}
        color={color}
        isSystem={isSystem}
        className="pr-4"
      />
    </>
  )
}
