import {
  describeVerification,
  knowledgeScopeLabel,
  observationTypeLabel,
} from "@/src/modules/intelligence/analysis-labels"
import type { AiEmailMessageDetail } from "@/src/modules/intelligence/types/intelligence.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"
import { BrainCircuit, CheckCircle2 } from "lucide-react"

type IntelligenceMessageProvenanceProps = {
  data: AiEmailMessageDetail
}

/** Observations and verifications attached to the original email. */
export function IntelligenceMessageProvenance({
  data,
}: IntelligenceMessageProvenanceProps) {
  return (
    <SummarySection
      title="Procedencia y verificaciones"
      subtitle="Registros que no se editan ni se borran, ligados al correo original."
    >
      {data.provenance.observations.map((observation) => (
        <Item
          key={`observation-${observation.sequence}`}
          variant="plain"
          className={"border-b border-border/60"}
        >
          <ItemMedia variant="icon">
            <BrainCircuit />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{`Observación ${observation.sequence} · ${observationTypeLabel(observation.knowledgeType)}`}</ItemTitle>
            <ItemDescription className="truncate text-xs">
              {`${knowledgeScopeLabel(observation.proposedScope)} · ${observation.knowledgeKey}`}
            </ItemDescription>
          </ItemContent>
        </Item>
      ))}
      {data.provenance.verifications.map((verification, index) => (
        <Item
          key={`verification-${verification.sequence}`}
          variant="plain"
          className={cn(
            !(index === data.provenance.verifications.length - 1) &&
              "border-b border-border/60"
          )}
        >
          <ItemMedia variant="icon">
            <CheckCircle2 />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{`Verificación ${verification.sequence}`}</ItemTitle>
            <ItemDescription className="truncate text-xs">
              {describeVerification({
                verdict: verification.verdict,
                verifierRole: verification.verifierRole,
                isGroundTruth: verification.isGroundTruth,
                notes: verification.notes,
                correctedPayload: verification.correctedPayload,
              })}
            </ItemDescription>
          </ItemContent>
        </Item>
      ))}
      {!data.provenance.observations.length &&
      !data.provenance.verifications.length ? (
        <p className="px-2 text-sm text-muted-foreground">
          Este correo aún no tiene observaciones ni verificaciones.
        </p>
      ) : null}
    </SummarySection>
  )
}
