"use client"

import { Palette } from "lucide-react"
import { Controller, type Control } from "react-hook-form"

import type { AccountFormValues } from "@/src/modules/finance/catalog/lib/account-form"
import { ColorPickerSwatch } from "@/src/shared/components/forms/color-picker"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Label } from "@/src/shared/components/ui/label"

export function AccountSheetAppearanceField({
  control,
}: {
  control: Control<AccountFormValues>
}) {
  return (
    <SummarySection title="Apariencia" icon={Palette}>
      <Controller
        control={control}
        name="color"
        render={({ field }) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="account-color">Color</Label>
            <ColorPickerSwatch
              id="account-color"
              variant="button"
              value={field.value}
              onChange={field.onChange}
            />
          </div>
        )}
      />
    </SummarySection>
  )
}
