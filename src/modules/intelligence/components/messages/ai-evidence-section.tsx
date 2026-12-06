"use client"

import { AiEvidenceReviewView } from "@/src/modules/intelligence/components/messages/evidence/ai-evidence-review-view"
import { AiEvidenceRunsView } from "@/src/modules/intelligence/components/messages/evidence/ai-evidence-runs-view"

type AiEvidenceSectionProps = {
  enabled: boolean
  view: "review" | "runs"
  onOpenMessage: (messageId: string) => void
}

export function AiEvidenceSection({
  enabled,
  view,
  onOpenMessage,
}: AiEvidenceSectionProps) {
  if (!enabled) {
    return null
  }

  return view === "runs" ? (
    <AiEvidenceRunsView />
  ) : (
    <AiEvidenceReviewView onOpenMessage={onOpenMessage} />
  )
}
