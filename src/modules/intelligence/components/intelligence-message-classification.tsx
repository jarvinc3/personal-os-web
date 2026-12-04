import {
  classificationRouteLabel,
  classificationTypeLabel,
  describeClassification,
} from "@/src/modules/intelligence/lib/classification-description"
import type { AiEmailMessageDetail } from "@/src/modules/intelligence/types/intelligence.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { BrainCircuit } from "lucide-react"

type MessageObservation =
  AiEmailMessageDetail["provenance"]["observations"][number]

type IntelligenceMessageClassificationProps = {
  observations: readonly MessageObservation[]
}

/** Automatic classifications proposed for the message. */
export function IntelligenceMessageClassification({
  observations,
}: IntelligenceMessageClassificationProps) {
  return (
    <SummarySection
      title="Clasificación del mensaje"
      subtitle="Propuesta para revisión; no crea movimientos en Finanzas."
    >
      {observations.map((item) => (
        <Item
          key={`classification-${item.sequence}`}
          variant="plain"
          className={"border-b border-border/60"}
        >
          <ItemMedia variant="icon">
            <BrainCircuit />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{`Ruta ${classificationRouteLabel(item.payload)} · ${classificationTypeLabel(item.payload)}`}</ItemTitle>
            <ItemDescription className="truncate text-xs">
              {describeClassification(item.payload)}
            </ItemDescription>
          </ItemContent>
        </Item>
      ))}
      {!observations.length ? (
        <p className="px-2 text-sm text-muted-foreground">
          Este mensaje aún no tiene una clasificación.
        </p>
      ) : null}
    </SummarySection>
  )
}
