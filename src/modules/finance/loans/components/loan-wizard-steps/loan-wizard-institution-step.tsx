"use client"

import { LandmarkIcon } from "lucide-react"

import { InstitutionTrigger } from "@/src/modules/finance/shared/components/pickers/institution-picker"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/src/shared/components/ui/field"

export function LoanWizardInstitutionStep({
  selectedInstitution,
  error,
  onPick,
}: {
  selectedInstitution: FinanceInstitution | null
  error?: string
  onPick: () => void
}) {
  return (
    <SummarySection title="Institución" icon={LandmarkIcon}>
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">
          Banco o financiera
        </FieldLabel>
        <InstitutionTrigger
          institution={selectedInstitution}
          placeholder="Elige la institución"
          onClick={onPick}
        />
        {error ? <FieldError>{error}</FieldError> : null}
      </Field>
      <FieldDescription className="text-xs">
        El nombre del prestamista se toma del banco.
      </FieldDescription>
    </SummarySection>
  )
}
