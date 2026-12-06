import type {
  ActiveReviewFilter,
  ReviewQueueFilters,
} from "@/src/modules/intelligence/lib/review/review-queue-filters"

import { ReviewActiveFilters } from "./ai-evidence-active-filters"
import { ReviewQueueToolbar } from "./ai-evidence-review-toolbar"

type ReviewEvidenceHeaderProps = {
  filters: ReviewQueueFilters
  activeFilters: ActiveReviewFilter[]
  locale: string
  onTabChange: (tab: ReviewQueueFilters["tab"]) => void
  onOpenFilters: () => void
  onOpenSettings: () => void
  onRemoveFilter: (filter: ActiveReviewFilter) => void
  onClearFilters: () => void
}

export function ReviewEvidenceHeader({
  filters,
  activeFilters,
  locale,
  onTabChange,
  onOpenFilters,
  onOpenSettings,
  onRemoveFilter,
  onClearFilters,
}: ReviewEvidenceHeaderProps) {
  return (
    <>
      <ReviewQueueToolbar
        tab={filters.tab}
        activeFilterCount={activeFilters.length}
        onTabChange={onTabChange}
        onOpenFilters={onOpenFilters}
        onOpenSettings={onOpenSettings}
      />
      <ReviewActiveFilters
        activeFilters={activeFilters}
        locale={locale}
        onRemove={onRemoveFilter}
        onClear={onClearFilters}
      />
    </>
  )
}
