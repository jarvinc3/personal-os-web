"use client"

import { CircleCheckIcon, TagIcon } from "lucide-react"
import type { FieldErrors } from "react-hook-form"

import { CategoryTrigger } from "@/src/modules/finance/shared/components/pickers/category-trigger"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import type { MerchantFormValues } from "@/src/modules/finance/merchants/lib/merchant-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"

export function MerchantCategoryFields({
  errors,
  selectedCategory,
  suggested,
  isPending,
  onPickCategory,
  onConfirmSuggested,
}: {
  errors: FieldErrors<MerchantFormValues>
  selectedCategory: FinanceCategory | null
  suggested: boolean
  isPending: boolean
  onPickCategory: () => void
  onConfirmSuggested: () => void
}) {
  return (
    <SummarySection title="Categoría" icon={TagIcon}>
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
          className="w-fit"
          disabled={isPending}
          onClick={onConfirmSuggested}
        >
          <CircleCheckIcon className="size-4 shrink-0" aria-hidden />
          Confirmar categoría
        </Button>
      ) : null}
    </SummarySection>
  )
}
