"use client"

import { Controller, type Control } from "react-hook-form"

import type { CardFormValues } from "@/src/modules/finance/cards/lib/card-form"
import {
  FINANCE_CARD_TYPE_LABEL,
  FINANCE_CARD_TYPES,
} from "@/src/modules/finance/shared/constants/catalog"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"

const TYPE_OPTIONS = FINANCE_CARD_TYPES.map((value) => ({
  value,
  label: FINANCE_CARD_TYPE_LABEL[value],
}))

type CardTypeToggleProps = {
  control: Control<CardFormValues>
}

export function CardTypeToggle({ control }: CardTypeToggleProps) {
  return (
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
          className="w-full"
        >
          {TYPE_OPTIONS.map((option) => (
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
  )
}
