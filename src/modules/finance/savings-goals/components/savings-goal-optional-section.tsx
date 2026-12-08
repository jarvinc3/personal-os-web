"use client"

import { CircleAlert, NotebookPenIcon } from "lucide-react"
import { Controller } from "react-hook-form"

import type { SavingsGoalSheetState } from "@/src/modules/finance/savings-goals/hooks/use-savings-goal-sheet"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

type SavingsGoalOptionalSectionProps = {
  state: SavingsGoalSheetState
}

export function SavingsGoalOptionalSection({
  state,
}: SavingsGoalOptionalSectionProps) {
  const { control, errors } = state

  return (
    <SummarySection title="Detalles opcionales" icon={CircleAlert} collapsible>
      <Controller
        control={control}
        name="description"
        render={({ field }) => (
          <Field
            data-invalid={errors.description ? true : undefined}
            className="gap-0.5"
          >
            <FieldLabel
              htmlFor="goal-description"
              className="pl-2 text-sm text-muted-foreground"
            >
              Descripción
            </FieldLabel>
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <NotebookPenIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                id="goal-description"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                aria-invalid={errors.description ? true : undefined}
              />
            </InputGroup>
            {errors.description?.message ? (
              <FieldError>{errors.description.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
    </SummarySection>
  )
}
