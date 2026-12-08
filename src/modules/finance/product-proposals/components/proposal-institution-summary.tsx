"use client"

import { Building2Icon, LandmarkIcon } from "lucide-react"

import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Button } from "@/src/shared/components/ui/button"

type ProposalInstitutionSummaryProps = {
  institution: FinanceInstitution
  onOpenPicker: () => void
}

export function ProposalInstitutionSummary({
  institution,
  onOpenPicker,
}: ProposalInstitutionSummaryProps) {
  return (
    <SummarySection title="Institución" icon={Building2Icon}>
      <p className="px-1 text-sm">
        <span className="font-medium">{institution.name}</span>
      </p>
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={onOpenPicker}
      >
        <LandmarkIcon className="size-4 shrink-0" aria-hidden />
        Cambiar institución
      </Button>
    </SummarySection>
  )
}
