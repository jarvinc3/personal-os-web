"use client"

import { ContactRoundIcon } from "lucide-react"
import { Controller, type Control, type FieldErrors } from "react-hook-form"

import { CategoryEmojiField } from "@/src/modules/finance/catalog/components/categories/category-emoji-field"
import type { CategoryFormValues } from "@/src/modules/finance/catalog/lib/category-form"
import { CategoryTrigger } from "@/src/modules/finance/shared/components/pickers/category-trigger"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

export function CategorySheetDataFields({
  control,
  errors,
  isSystem,
  selectedParent,
  emojiSuggestions,
  onPickEmoji,
  onPickParent,
}: {
  control: Control<CategoryFormValues>
  errors: FieldErrors<CategoryFormValues>
  isSystem: boolean
  selectedParent: FinanceCategory | null
  emojiSuggestions: string[]
  onPickEmoji: (emoji: string) => void
  onPickParent: () => void
}) {
  return (
    <SummarySection title="Datos" icon={ContactRoundIcon}>
      <div data-emoji-panel-host className="flex flex-col gap-2">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <Controller
              control={control}
              name="name"
              render={({ field }) => (
                <Field
                  data-invalid={errors.name ? true : undefined}
                  data-disabled={isSystem ? true : undefined}
                  className="gap-0.5"
                >
                  <FieldLabel
                    htmlFor="category-name"
                    className="pl-2 text-sm text-muted-foreground"
                  >
                    Nombre
                  </FieldLabel>
                  <InputGroup className="h-10 overflow-hidden px-1">
                    <InputGroupAddon align="inline-start">
                      <ContactRoundIcon className="text-muted-foreground" />
                    </InputGroupAddon>
                    <InputGroupInput
                      id="category-name"
                      value={field.value}
                      onChange={(event) => field.onChange(event.target.value)}
                      onBlur={field.onBlur}
                      placeholder="Supermercado"
                      disabled={isSystem}
                      aria-invalid={errors.name ? true : undefined}
                    />
                  </InputGroup>
                  {errors.name?.message ? (
                    <FieldError>{errors.name.message}</FieldError>
                  ) : null}
                </Field>
              )}
            />
          </div>
          <div className="w-14 shrink-0">
            <Controller
              control={control}
              name="icon"
              render={({ field }) => (
                <CategoryEmojiField
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  error={errors.icon?.message}
                  disabled={isSystem}
                />
              )}
            />
          </div>
        </div>
        {emojiSuggestions.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-muted-foreground">Sugeridos</span>
            {emojiSuggestions.map((emoji) => (
              <button
                key={emoji}
                type="button"
                aria-label={`Usar ${emoji}`}
                className={cn(
                  "flex size-8 items-center justify-center rounded-full border border-border text-base",
                  PRESSABLE_CLASS
                )}
                onClick={() => onPickEmoji(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">
          Categoría padre
        </FieldLabel>
        <CategoryTrigger
          category={selectedParent}
          placeholder="Sin padre"
          disabled={isSystem}
          onClick={onPickParent}
        />
        {errors.parentId?.message ? (
          <FieldError>{errors.parentId.message}</FieldError>
        ) : null}
      </Field>
    </SummarySection>
  )
}
