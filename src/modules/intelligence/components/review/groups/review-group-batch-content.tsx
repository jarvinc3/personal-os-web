import {
  canBatchReviewGroup,
  countLabel,
  reviewGroupBatchResultLines,
} from "@/src/modules/intelligence/lib/review/review-groups"
import type {
  AiReviewGroup,
  AiReviewGroupVerificationResult,
} from "@/src/modules/intelligence/types/intelligence.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Badge } from "@/src/shared/components/ui/badge"
import { CheckCircle2, FileText } from "lucide-react"

export function ReviewGroupBatchResult({
  result,
}: {
  result: AiReviewGroupVerificationResult
}) {
  return (
    <SummarySection title="Resultado del lote" icon={CheckCircle2}>
      <ul className="flex flex-col gap-1 p-2 text-sm" aria-live="polite">
        {reviewGroupBatchResultLines(result).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </SummarySection>
  )
}

export function ReviewGroupBatchSamples({
  group,
  verifiable,
}: {
  group: AiReviewGroup
  verifiable: number
}) {
  return (
    <>
      <SummarySection title="Asuntos de muestra" icon={FileText}>
        <ul className="list-disc py-2 pr-2 pl-6 text-sm text-muted-foreground">
          {group.sampleSubjects.map((subject) => (
            <li key={subject} className="wrap-break-word">
              {subject || "(sin asunto)"}
            </li>
          ))}
        </ul>
      </SummarySection>
      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary">
          {countLabel(verifiable, "por verificar", "por verificar")}
        </Badge>
        {group.pendingHoldout > 0 ? (
          <Badge variant="warning">
            {countLabel(group.pendingHoldout, "HOLDOUT fuera", "HOLDOUT fuera")}
          </Badge>
        ) : null}
        {canBatchReviewGroup(group) ? null : (
          <span className="text-xs text-muted-foreground">
            Solo quedan HOLDOUT: se revisan uno a uno en la cola.
          </span>
        )}
      </div>
    </>
  )
}
