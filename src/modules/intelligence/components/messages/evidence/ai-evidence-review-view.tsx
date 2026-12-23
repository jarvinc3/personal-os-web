"use client"

import { useCallback, useMemo } from "react"
import { useSearchParams } from "next/navigation"

import { useAiEvidence } from "@/src/modules/intelligence/hooks/review/use-ai-evidence"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import {
  activeReviewFilters,
  readReviewQueueFilters,
  reviewQueueApiQuery,
} from "@/src/modules/intelligence/lib/review/review-queue-filters"
import { INTELLIGENCE_SHEET_KEYS } from "@/src/modules/intelligence/constants/sheet-keys"
import { useRegisterTabBarSelection } from "@/src/shared/context/tab-bar-context"
import { resolveInfiniteListErrorState } from "@/src/shared/lib/feedback/infinite-list-error"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

import { ReviewQueueList } from "./ai-evidence-review-list"
import { ReviewEvidenceHeader } from "./ai-evidence-review-header"
import { AiEvidenceReviewSheets } from "./ai-evidence-review-sheets"
import { ReviewSelectionActions } from "./ai-evidence-selection-actions"
import { useReviewQueueActions } from "./use-review-queue-actions"
import { useReviewSelectionState } from "./use-review-selection-state"
import { useReviewVerification } from "./use-review-verification"

function useReviewSelectionHeader(
  selection: ReturnType<typeof useReviewSelectionState>
): void {
  useRegisterTabBarSelection(
    selection.selectionMode
      ? {
          count: selection.selectedMessageIds.length,
          actions: [],
          onExit: selection.toggleSelectionMode,
        }
      : null
  )
}

export function AiEvidenceReviewView({
  onOpenMessage,
}: {
  onOpenMessage: (messageId: string) => void
}) {
  const searchParams = useSearchParams()
  const locale = useFormatLocale()
  const filters = readReviewQueueFilters(searchParams)
  const activeFilters = activeReviewFilters(filters)
  const selection = useReviewSelectionState()
  useReviewSelectionHeader(selection)
  const { reviewQueueQuery, verifyMutation, verifySelectionMutation } =
    useAiEvidence(true, "review", reviewQueueApiQuery(filters))
  const review = useSheetParam(INTELLIGENCE_SHEET_KEYS.review)
  const focus = useSheetParam(INTELLIGENCE_SHEET_KEYS.focus)
  const filtersSheet = useSheetParam(INTELLIGENCE_SHEET_KEYS.reviewFilters)
  const selectionSheet = useSheetParam(INTELLIGENCE_SHEET_KEYS.reviewSelection)
  const settingsSheet = useSheetParam(INTELLIGENCE_SHEET_KEYS.reviewSettings)
  const messages = useMemo(
    () => reviewQueueQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [reviewQueueQuery.data?.pages]
  )
  const { fetchNextPage, hasNextPage, isFetchingNextPage } = reviewQueueQuery
  const errorState = resolveInfiniteListErrorState({
    hasError: reviewQueueQuery.isError,
    itemCount: messages.length,
  })
  const reviewedMessage = messages.find(
    (message) => message.id === review.sheetId
  )
  const selectedHoldoutCount = messages.filter(
    (message) =>
      message.partition === "HOLDOUT" &&
      selection.selectedMessageIds.includes(message.id)
  ).length
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  const queueActions = useReviewQueueActions({
    filters,
    onFiltersChange: selection.resetSelection,
  })
  const verification = useReviewVerification({
    verifyMutation,
    verifySelectionMutation,
    onReviewed: () => review.setOpen(false),
    onSelectionApplied: selection.resetSelection,
    onCloseSelectionSheet: () => selectionSheet.setOpen(false),
  })

  return (
    <div className="flex flex-col gap-3">
      <ReviewEvidenceHeader
        filters={filters}
        activeFilters={activeFilters}
        locale={locale}
        onTabChange={(tab) => queueActions.changeFilters({ tab })}
        onOpenFilters={() => filtersSheet.setOpen(true)}
        onOpenSettings={() => settingsSheet.setOpen(true)}
        onRemoveFilter={queueActions.removeFilter}
        onClearFilters={queueActions.clearFilters}
      />
      <div className="flex flex-col gap-2">
        {messages.length && filters.tab === "pending" ? (
          <ReviewSelectionActions
            selectionMode={selection.selectionMode}
            selectedCount={selection.selectedMessageIds.length}
            onOpenFocus={() => focus.setOpen(true)}
            onCancelSelection={selection.toggleSelectionMode}
            onVerifySelection={() => selectionSheet.setOpen(true)}
          />
        ) : null}
        <ReviewQueueList
          messages={messages}
          isPending={reviewQueueQuery.isPending}
          errorState={errorState}
          filters={filters}
          activeFilters={activeFilters}
          selectionMode={selection.selectionMode}
          selectedMessageIds={selection.selectedMessageIds}
          hasNextPage={Boolean(hasNextPage)}
          isFetchingNextPage={isFetchingNextPage}
          onToggleSelection={selection.toggleSelection}
          onStartSelection={selection.startSelectionWith}
          onOpenMessage={onOpenMessage}
          onReview={(messageId) => review.setOpen(true, messageId)}
          onClearFilters={queueActions.clearFilters}
          onRetry={() => void reviewQueueQuery.refetch()}
          onLoadMore={loadMore}
        />
      </div>
      <AiEvidenceReviewSheets
        model={{
          review,
          focus,
          filters: filtersSheet,
          selection: selectionSheet,
          settings: settingsSheet,
          messages,
          reviewedMessage,
          selectedMessageIds: selection.selectedMessageIds,
          selectedHoldoutCount,
          filtersValue: filters,
          verifyMutation,
          verifySelectionMutation,
          verification,
          onApplyFilters: queueActions.applyFilters,
          onLoadMore: loadMore,
          hasNextPage: Boolean(hasNextPage),
          isFetchingNextPage,
        }}
      />
    </div>
  )
}
