import type { AiReviewQueueItem } from "@/src/modules/intelligence/types/intelligence.types"
import { ReviewQueueRow } from "@/src/modules/intelligence/components/review/review-queue-row"
import { shortMessageId } from "@/src/modules/intelligence/lib/messages/message-id"
import type {
  ActiveReviewFilter,
  ReviewQueueFilters,
} from "@/src/modules/intelligence/lib/review/review-queue-filters"
import { REVIEW_SELECTION_MAX_MESSAGES } from "@/src/modules/intelligence/lib/review/review-selection"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { InfiniteListErrorFooter } from "@/src/shared/components/feedback/infinite-list-error-footer"
import { Button } from "@/src/shared/components/ui/button"
import { Checkbox } from "@/src/shared/components/ui/checkbox"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { AlertCircle, RotateCcw } from "lucide-react"

import { ReviewQueueEmpty } from "./ai-evidence-review-empty"

type ReviewQueueListProps = {
  messages: AiReviewQueueItem[]
  isPending: boolean
  errorState: "none" | "inline" | "full"
  filters: ReviewQueueFilters
  activeFilters: ActiveReviewFilter[]
  selectionMode: boolean
  selectedMessageIds: string[]
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onToggleSelection: (messageId: string) => void
  onOpenMessage: (messageId: string) => void
  onReview: (messageId: string) => void
  onClearFilters: () => void
  onRetry: () => void
  onLoadMore: () => void
}

export function ReviewQueueList({
  messages,
  isPending,
  errorState,
  filters,
  activeFilters,
  selectionMode,
  selectedMessageIds,
  hasNextPage,
  isFetchingNextPage,
  onToggleSelection,
  onOpenMessage,
  onReview,
  onClearFilters,
  onRetry,
  onLoadMore,
}: ReviewQueueListProps) {
  if (isPending) {
    return (
      <div
        className="flex flex-col gap-2 p-2"
        aria-label="Cargando cola de revisión"
      >
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    )
  }

  if (errorState === "full") {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <AlertCircle aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>No se pudo cargar la cola</EmptyTitle>
          <EmptyDescription>
            Tu correo ya importado se conserva.
          </EmptyDescription>
        </EmptyHeader>
        <Button type="button" onClick={onRetry}>
          <RotateCcw data-icon="inline-start" /> Reintentar
        </Button>
      </Empty>
    )
  }

  if (messages.length === 0) {
    return (
      <ReviewQueueEmpty
        filters={filters}
        activeFilters={activeFilters}
        onClear={onClearFilters}
      />
    )
  }

  return (
    <>
      {messages.map((message) => {
        const selected = selectedMessageIds.includes(message.id)
        const row = (
          <ReviewQueueRow
            message={message}
            onOpenMessage={onOpenMessage}
            onReview={() => onReview(message.id)}
          />
        )
        return selectionMode ? (
          <div key={message.id} className="flex items-start gap-2">
            <Checkbox
              checked={selected}
              disabled={
                selectedMessageIds.length >= REVIEW_SELECTION_MAX_MESSAGES &&
                !selected
              }
              aria-label={`Seleccionar correo ${shortMessageId(message.id)}`}
              className="mt-5"
              onCheckedChange={() => onToggleSelection(message.id)}
            />
            <div className="min-w-0 flex-1">{row}</div>
          </div>
        ) : (
          <div key={message.id}>{row}</div>
        )
      })}
      {errorState === "inline" ? (
        <InfiniteListErrorFooter
          title="No se pudieron cargar más correos"
          isRetrying={isFetchingNextPage}
          onRetry={onLoadMore}
        />
      ) : (
        <InfiniteListSentinel
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          onLoadMore={onLoadMore}
        />
      )}
    </>
  )
}
