"use client"

import { Building2Icon, LandmarkIcon } from "lucide-react"

import { InstitutionForm } from "@/src/modules/finance/institutions"
import { institutionApprovalPrefill } from "@/src/modules/finance/product-proposals/lib/proposal-approval"
import type {
  EmailProductProposal,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Button } from "@/src/shared/components/ui/button"

type ProposalInstitutionStepProps = {
  proposal: EmailProductProposal
  onOpenPicker: () => void
  onCreated: (institution: FinanceInstitution) => void
  onDone: () => void
}

export function ProposalInstitutionStep({
  proposal,
  onOpenPicker,
  onCreated,
  onDone,
}: ProposalInstitutionStepProps) {
  return (
    <div className="flex flex-col gap-4">
      <SummarySection title="Institución" icon={Building2Icon}>
        <p className="px-1 text-sm text-muted-foreground">
          El correo no coincide con una institución tuya. Créala con el
          formulario de siempre o elige una que ya tengas.
        </p>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={onOpenPicker}
        >
          <LandmarkIcon className="size-4 shrink-0" aria-hidden />
          Elegir una existente
        </Button>
      </SummarySection>
      <InstitutionForm
        prefill={institutionApprovalPrefill(proposal)}
        startAtForm
        onCreated={onCreated}
        onDone={onDone}
      />
    </div>
  )
}
