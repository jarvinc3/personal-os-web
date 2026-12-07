"use client"

import { InfoIcon, LinkIcon, StickyNoteIcon } from "lucide-react"
import { Controller, type Control, type FieldErrors } from "react-hook-form"

import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import { CategoryTrigger } from "@/src/modules/finance/shared/components/pickers/category-trigger"
import type { SubscriptionFormValues } from "@/src/modules/finance/subscriptions/lib/subscription-form"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

export function SubscriptionDetailFields({
  control,
  errors,
  category,
  isPending,
  onPickCategory,
}: {
  control: Control<SubscriptionFormValues>
  errors: FieldErrors<SubscriptionFormValues>
  category: FinanceCategory | null
  isPending: boolean
  onPickCategory: () => void
}) {
  return (
    <SummarySection title="Detalles opcionales" icon={InfoIcon} collapsible>
      <Controller
        control={control}
        name="trialEndsAt"
        render={({ field }) => (
          <FinanceDateField
            label="Fin de la prueba"
            value={field.value}
            onChange={field.onChange}
            error={errors.trialEndsAt?.message}
          />
        )}
      />
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">
          Categoría
        </FieldLabel>
        <CategoryTrigger
          category={category}
          disabled={isPending}
          onClick={onPickCategory}
        />
      </Field>
      <Controller
        control={control}
        name="manageUrl"
        render={({ field }) => (
          <Field
            data-invalid={errors.manageUrl ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="subscription-manage-url"
              className="pl-2 text-sm text-muted-foreground"
            >
              Enlace de gestión
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <LinkIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="subscription-manage-url"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                aria-invalid={errors.manageUrl ? true : undefined}
              />
            </InputGroup>
            {errors.manageUrl?.message ? (
              <FieldError>{errors.manageUrl.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
      <Controller
        control={control}
        name="notes"
        render={({ field }) => (
          <Field
            data-invalid={errors.notes ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="subscription-notes"
              className="pl-2 text-sm text-muted-foreground"
            >
              Notas
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <StickyNoteIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="subscription-notes"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                aria-invalid={errors.notes ? true : undefined}
              />
            </InputGroup>
            {errors.notes?.message ? (
              <FieldError>{errors.notes.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
    </SummarySection>
  )
}
