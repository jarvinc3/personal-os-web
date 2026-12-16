"use client"

import { ReviewGroupBatchSheet } from "@/src/modules/intelligence/components/review/groups/review-group-batch-sheet"
import { buildReviewGroupActions } from "@/src/modules/intelligence/components/review/groups/review-group-actions"
import { ReviewGroupRow } from "@/src/modules/intelligence/components/review/groups/review-group-row"
import {
  ReviewGroupsDisconnected,
  ReviewGroupsEmpty,
  ReviewGroupsError,
  ReviewGroupsLoading,
} from "@/src/modules/intelligence/components/review/groups/review-groups-states"
import { reviewGroupKey } from "@/src/modules/intelligence/lib/review/review-groups"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { InfiniteListErrorFooter } from "@/src/shared/components/feedback/infinite-list-error-footer"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"

import { useReviewGroupsSection } from "./use-review-groups-section"

type ReviewGroupsSectionProps = {
  enabled: boolean
  onOpenMessage: (messageId: string) => void
}

export function ReviewGroupsSection({
  enabled,
  onOpenMessage,
}: ReviewGroupsSectionProps) {
  const section = useReviewGroupsSection({ enabled })

  if (section.sectionState === "disconnected") {
    return <ReviewGroupsDisconnected />
  }

  return (
    <div className="flex flex-col gap-2">
      {section.sectionState === "loading" ? (
        <ReviewGroupsLoading />
      ) : section.sectionState === "error" ? (
        <ReviewGroupsError onRetry={() => void section.groupsQuery.refetch()} />
      ) : section.sectionState === "empty" ? (
        <ReviewGroupsEmpty />
      ) : (
        <>
          {section.groups.map((group) => {
            const onTag = () => section.openGroup(group)
            return (
              <RowActionSurface
                key={reviewGroupKey(group)}
                actions={buildReviewGroupActions({ group, onTag })}
              >
                <ReviewGroupRow
                  group={group}
                  onTag={onTag}
                  onOpenMessage={onOpenMessage}
                />
              </RowActionSurface>
            )
          })}
          {section.errorState === "inline" ? (
            <InfiniteListErrorFooter
              title="No se pudieron cargar más grupos"
              isRetrying={section.isFetchingNextPage}
              onRetry={section.loadMore}
            />
          ) : (
            <InfiniteListSentinel
              hasNextPage={section.hasNextPage}
              isFetchingNextPage={section.isFetchingNextPage}
              onLoadMore={section.loadMore}
            />
          )}
        </>
      )}

      <ReviewGroupBatchSheet
        open={section.sheetOpen}
        onOpenChange={section.closeSheet}
        group={section.selectedGroup}
        verification={section.sheetVerification}
        pending={section.batchMutation.isPending}
        pendingVerdict={
          section.batchMutation.isPending
            ? section.batchMutation.variables?.verdict
            : undefined
        }
        onApply={(input) => void section.applyBatch(input)}
      />
    </div>
  )
}
