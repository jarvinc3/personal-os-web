import { MessageRepresentation } from "@/src/modules/intelligence/components/messages/message-representation"
import {
  classificationRouteLabel,
  classificationTypeLabel,
} from "@/src/modules/intelligence/lib/messages/classification-description"
import {
  verifierActorLabel,
  verificationVerdictLabel,
} from "@/src/modules/intelligence/lib/usage/analysis-labels"
import { modelLabel } from "@/src/modules/intelligence/lib/shared/model-label"
import type { AiEmailMessageDetail } from "@/src/modules/intelligence/types/intelligence.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { formatDateTime } from "@/src/shared/lib/format/date-format"
import {
  BrainCircuit,
  CheckCircle2,
  CpuIcon,
  FileText,
  ShieldCheck,
} from "lucide-react"

type MessageObservation =
  AiEmailMessageDetail["provenance"]["observations"][number]
type MessageVerification =
  AiEmailMessageDetail["provenance"]["verifications"][number]

type IntelligenceMessageSummaryProps = {
  data: AiEmailMessageDetail
  lastClassification: MessageObservation | undefined
  lastVerification: MessageVerification | undefined
  formatLocale: string
}

export function IntelligenceMessageSummary({
  data,
  lastClassification,
  lastVerification,
  formatLocale,
}: IntelligenceMessageSummaryProps) {
  return (
    <>
      <SummarySection
        title="Resumen"
        subtitle="Qué pasó con este correo, en una línea."
        icon={ShieldCheck}
      >
        <Item variant="plain" className={"border-b border-border/60"}>
          <ItemMedia variant="icon">
            <BrainCircuit />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{"Clasificación automática"}</ItemTitle>
            <ItemDescription className="truncate text-xs">
              {lastClassification
                ? `${classificationTypeLabel(lastClassification.payload)} · ${classificationRouteLabel(lastClassification.payload)}`
                : "Todavía no tiene clasificación automática."}
            </ItemDescription>
          </ItemContent>
        </Item>
        <Item variant="plain">
          <ItemMedia variant="icon">
            <CpuIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{"Modelo que lo clasificó"}</ItemTitle>
            <ItemDescription className="truncate text-xs">
              {modelLabel({
                provider: data.classificationProvider,
                model: data.classificationModel,
              })}
            </ItemDescription>
          </ItemContent>
        </Item>
        <Item variant="plain">
          <ItemMedia variant="icon">
            <CheckCircle2 />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{"Revisión de una persona"}</ItemTitle>
            <ItemDescription className="truncate text-xs">
              {lastVerification
                ? `${verificationVerdictLabel(lastVerification.verdict)} por ${verifierActorLabel(lastVerification.verifierRole)} · ${formatDateTime(lastVerification.createdAt, formatLocale)}`
                : "Todavía sin revisión de una persona."}
            </ItemDescription>
          </ItemContent>
        </Item>
      </SummarySection>
      <SummarySection
        title="Detalles técnicos"
        subtitle="Las tres versiones del texto y de dónde salieron."
        icon={FileText}
        collapsible
      >
        <MessageRepresentation
          title="Canónica"
          description="Texto normalizado que usa la clasificación."
          value={data.content?.canonicalBody}
        />
        <MessageRepresentation
          title="Saneada"
          description="Sin datos personales que se puedan reutilizar."
          value={data.content?.sanitizedBody}
        />
        <MessageRepresentation
          title="Cruda"
          description="Cuerpo original tal como llegó, con retención limitada."
          value={data.content?.rawBody}
          scrolls
        />
      </SummarySection>
    </>
  )
}
