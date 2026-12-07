"use client"

import { PaletteIcon } from "lucide-react"
import { Controller, type Control } from "react-hook-form"

import type { CategoryFormValues } from "@/src/modules/finance/catalog/lib/category-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { ColorPickerSwatch } from "@/src/shared/components/forms/color-picker"
import { Label } from "@/src/shared/components/ui/label"

export function CategorySheetAppearanceField({
  control,
  isSystem,
}: {
  control: Control<CategoryFormValues>
  isSystem: boolean
}) {
  return (
    <SummarySection title="Apariencia" icon={PaletteIcon}>
      <Controller
        control={control}
        name="color"
        render={({ field }) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="category-color">Color</Label>
            <ColorPickerSwatch
              id="category-color"
              variant="button"
              value={field.value}
              onChange={field.onChange}
              disabled={isSystem}
            />
          </div>
        )}
      />
    </SummarySection>
  )
}
