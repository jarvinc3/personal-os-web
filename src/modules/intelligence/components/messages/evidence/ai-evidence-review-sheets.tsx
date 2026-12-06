"use client"

import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { ReviewSheet } from "@/src/modules/intelligence/components/review/review-sheet"
import { ReviewFocusSheet } from "@/src/modules/intelligence/components/review/review-focus-sheet"
import { ReviewFiltersSheet } from "@/src/modules/intelligence/components/review/filters/review-filters-sheet"
import { ReviewSelectionSheet } from "@/src/modules/intelligence/components/review/selection/review-selection-sheet"
import { ReviewSettingsSheet } from "@/src/modules/intelligence/components/review/settings/review-settings-sheet"
import type { useAiEvidence } from "@/src/modules/intelligence/hooks/review/use-ai-evidence"
import type { ReviewQueueFilters } from "@/src/modules/intelligence/lib/review/review-queue-filters"
import type { AiReviewQueueItem } from "@/src/modules/intelligence/types/intelligence.types"

import type { useReviewVerification } from "./use-review-verification"

type SheetParam = ReturnType<typeof useSheetParam>

export type ReviewEvidenceSheetsModel = {
  review: SheetParam
  focus: SheetParam
  filters: SheetParam
  selection: SheetParam
  settings: SheetParam
  messages: AiReviewQueueItem[]
  reviewedMessage: AiReviewQueueItem | undefined
  selectedMessageIds: string[]
  selectedHoldoutCount: number
  filtersValue: ReviewQueueFilters
  verifyMutation: ReturnType<typeof useAiEvidence>["verifyMutation"]
  verifySelectionMutation: ReturnType<
    typeof useAiEvidence
  >["verifySelectionMutation"]
  verification: ReturnType<typeof useReviewVerification>
  onApplyFilters: (patch: Partial<ReviewQueueFilters>) => void
  onLoadMore: () => void
  hasNextPage: boolean
  isFetchingNextPage: boolean
}

/** Las cinco hojas del panel de evidencia, en un solo bloque. */
export function AiEvidenceReviewSheets({
  model,
}: {
  model: ReviewEvidenceSheetsModel
}) {
  const {
    review,
    focus,
    filters,
    selection,
    settings,
    messages,
    reviewedMessage,
    selectedMessageIds,
    selectedHoldoutCount,
    filtersValue,
    verifyMutation,
    verifySelectionMutation,
    verification,
    onApplyFilters,
    onLoadMore,
    hasNextPage,
    isFetchingNextPage,
  } = model

  return (
    <>
      <ReviewSheet
        open={review.open}
        onOpenChange={review.setOpen}
        messageId={review.sheetId ?? null}
        partition={reviewedMessage?.partition}
        pendingVerdict={
          verifyMutation.isPending &&
          verifyMutation.variables?.messageId === review.sheetId
            ? verifyMutation.variables?.input.verdict
            : undefined
        }
        onSubmit={verification.submitVerification}
      />

      <ReviewFocusSheet
        open={focus.open}
        onOpenChange={focus.setOpen}
        messages={messages}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onLoadMore={onLoadMore}
        pending={
          verifyMutation.isPending && verifyMutation.variables
            ? {
                messageId: verifyMutation.variables.messageId,
                verdict: verifyMutation.variables.input.verdict,
              }
            : undefined
        }
        onSubmit={(messageId, input) =>
          void verification.verifyMessage({ messageId, input })
        }
      />

      <ReviewFiltersSheet
        open={filters.open}
        onOpenChange={filters.setOpen}
        filters={filtersValue}
        onApply={onApplyFilters}
      />
      <ReviewSelectionSheet
        open={selection.open}
        onOpenChange={selection.setOpen}
        messageIds={selectedMessageIds}
        holdoutCount={selectedHoldoutCount}
        pending={verifySelectionMutation.isPending}
        pendingVerdict={
          verifySelectionMutation.isPending
            ? verifySelectionMutation.variables?.verdict
            : undefined
        }
        onApply={(input) => void verification.verifySelection(input)}
      />
      <ReviewSettingsSheet
        open={settings.open}
        onOpenChange={settings.setOpen}
      />
    </>
  )
}
