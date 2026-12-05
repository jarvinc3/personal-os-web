"use client"

import { EmailSignalSection } from "@/src/modules/intelligence/components/gmail/email-signal-section"
import { IntelligenceMessageClassification } from "@/src/modules/intelligence/components/messages/intelligence-message-classification"
import { IntelligenceMessageProvenance } from "@/src/modules/intelligence/components/messages/intelligence-message-provenance"
import { IntelligenceMessageSummary } from "@/src/modules/intelligence/components/messages/intelligence-message-summary"
import { latestBySequence } from "@/src/modules/intelligence/lib/usage/analysis-labels"
import type { AiEmailMessageDetail } from "@/src/modules/intelligence/types/intelligence.types"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"

type IntelligenceMessageContentProps = {
  data: AiEmailMessageDetail
}

export function IntelligenceMessageContent({
  data,
}: IntelligenceMessageContentProps) {
  const formatLocale = useFormatLocale()
  const classificationObservations = data.provenance.observations.filter(
    (item) => item.knowledgeType === "EMAIL_CLASSIFICATION"
  )
  const lastVerification = latestBySequence(data.provenance.verifications)
  const lastClassification = latestBySequence(classificationObservations)

  return (
    <div className="flex flex-col gap-4 p-2">
      <IntelligenceMessageSummary
        data={data}
        lastClassification={lastClassification}
        lastVerification={lastVerification}
        formatLocale={formatLocale}
      />
      <IntelligenceMessageClassification
        observations={classificationObservations}
      />
      <EmailSignalSection message={data} />
      <IntelligenceMessageProvenance data={data} />
    </div>
  )
}
