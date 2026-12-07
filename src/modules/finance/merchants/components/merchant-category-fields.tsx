"use client"

import { CircleCheckIcon } from "lucide-react"
import type { FieldErrors, UseFormSetValue } from "react-hook-form"

import { CategoryTrigger } from "@/src/modules/finance/shared/components/pickers/category-trigger"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import type {
  FinanceCategory,
  FinanceCategoryType,
} from "@/src/modules/finance/shared/types/entities.types"
import type { MerchantFormValues } from "@/src/modules/finance/merchants/lib/merchant-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import { StoreIcon } from "lucide-react"

const CATEGORY_TYPE_OPTIONS = [
  { value: "EXPENSE" as const, label: "Gasto" },
  { value: "INCOME" as const, label: "Ingreso" },
]

export function MerchantCategoryFields({
  errors,
  setValue,
  categoryType,
  onPickType,
  selectedCategory,
  suggested,
  isPending,
  onPickCategory,
  onConfirmSuggested,
}: {
  errors: FieldErrors<MerchantFormValues>
  setValue: UseFormSetValue<MerchantFormValues>
  categoryType: FinanceCategoryType
  onPickType: (type: FinanceCategoryType) => void
  selectedCategory: FinanceCategory | null
  suggested: boolean
  isPending: boolean
  onPickCategory: () => void
  onConfirmSuggested: () => void
}) {
  return (
    <SummarySection title="Categoría" icon={StoreIcon}>
      <ToggleGroup
        value={[categoryType]}
        onValueChange={(next) => {
          if (next.length === 0) {
            return
          }
          const nextType = next[0]
          onPickType(nextType)
          setValue("categoryId", CATALOG_NONE, { shouldDirty: true })
        }}
        variant="outline"
        size="sm"
        aria-label="Tipo de categoría"
      >
        {CATEGORY_TYPE_OPTIONS.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className="rounded-full"
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <Field className="gap-1">
        <FieldLabel className="flex items-center gap-2 text-sm text-muted-foreground">
          Categoría por defecto
          {suggested ? <Badge variant="warning">Sugerida</Badge> : null}
        </FieldLabel>
        <CategoryTrigger category={selectedCategory} onClick={onPickCategory} />
        {errors.categoryId?.message ? (
          <FieldError>{errors.categoryId.message}</FieldError>
        ) : null}
      </Field>

      {suggested ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={onConfirmSuggested}
        >
          <CircleCheckIcon className="size-4 shrink-0" />
          Confirmar categoría
        </Button>
      ) : null}
    </SummarySection>
  )
}
