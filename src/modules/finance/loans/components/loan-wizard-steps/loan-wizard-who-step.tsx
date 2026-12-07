"use client"

import { LandmarkIcon, UserIcon } from "lucide-react"
import { Controller } from "react-hook-form"

import type { LoanWizardValues } from "@/src/modules/finance/loans/lib/loan-form"
import type { LoanWizardStepForm } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-step-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  FIELD_CHOICE_CLASS_NAME,
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldMedia,
  FieldTitle,
  activeRowStyle,
} from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { getModule } from "@/src/shared/constants/module-registry"
import { cn } from "@/src/shared/lib/utils"

const MODULE_ACCENT = getModule("finance").accent

export function LoanWizardWhoStep({
  control,
  errors,
  values,
  onSelectWho,
}: LoanWizardStepForm & {
  values: LoanWizardValues
  onSelectWho: (who: LoanWizardValues["who"]) => void
}) {
  const who = values.who ?? "BANK"
  return (
    <SummarySection title="¿Con quién es el préstamo?" icon={LandmarkIcon}>
      <FieldLabel
        onClick={() => onSelectWho("BANK")}
        className={cn(FIELD_CHOICE_CLASS_NAME, "border-border bg-card")}
        style={activeRowStyle(MODULE_ACCENT, who === "BANK")}
      >
        <FieldMedia icon={LandmarkIcon} />
        <FieldContent>
          <FieldTitle className="text-sm">Un banco o financiera</FieldTitle>
          <FieldDescription className="text-xs text-muted-foreground">
            Usa tus instituciones
          </FieldDescription>
        </FieldContent>
      </FieldLabel>
      <FieldLabel
        onClick={() => onSelectWho("PERSON")}
        className={cn(FIELD_CHOICE_CLASS_NAME, "border-border bg-card")}
        style={activeRowStyle(MODULE_ACCENT, who === "PERSON")}
      >
        <FieldMedia icon={UserIcon} />
        <FieldContent>
          <FieldTitle className="text-sm">Una persona</FieldTitle>
          <FieldDescription className="text-xs text-muted-foreground">
            Familiar o amigo
          </FieldDescription>
        </FieldContent>
      </FieldLabel>
      {who === "PERSON" ? (
        <Controller
          control={control}
          name="lenderName"
          render={({ field }) => (
            <Field
              data-invalid={errors.lenderName ? true : undefined}
              className="gap-0.5"
            >
              <FieldLabel
                htmlFor="wizard-lender"
                className="pl-2 text-sm text-muted-foreground"
              >
                Prestamista
              </FieldLabel>
              <InputGroup className="h-10 overflow-hidden px-1">
                <InputGroupAddon align="inline-start">
                  <UserIcon className="text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupInput
                  id="wizard-lender"
                  value={field.value}
                  onChange={(event) => field.onChange(event.target.value)}
                  onBlur={field.onBlur}
                  placeholder="Juan Pérez"
                  aria-invalid={errors.lenderName ? true : undefined}
                />
              </InputGroup>
              {errors.lenderName?.message ? (
                <FieldError>{errors.lenderName.message}</FieldError>
              ) : null}
            </Field>
          )}
        />
      ) : null}
    </SummarySection>
  )
}
