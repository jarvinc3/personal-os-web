import type { ActiveReviewFilter } from "@/src/modules/intelligence/lib/review/review-queue-filters"
import { Button } from "@/src/shared/components/ui/button"
import { Eraser, X } from "lucide-react"

import { describeActiveFilter } from "./ai-evidence-filter-labels"

type ReviewActiveFiltersProps = {
  activeFilters: ActiveReviewFilter[]
  locale: string
  onRemove: (filter: ActiveReviewFilter) => void
  onClear: () => void
}

export function ReviewActiveFilters({
  activeFilters,
  locale,
  onRemove,
  onClear,
}: ReviewActiveFiltersProps) {
  if (activeFilters.length === 0) {
    return null
  }

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      aria-label="Filtros activos"
    >
      {activeFilters.map((filter) => {
        const label = describeActiveFilter(filter, locale)
        return (
          <Button
            key={`${filter.kind}:${"value" in filter ? filter.value : "on"}`}
            type="button"
            size="sm"
            variant="secondary"
            aria-label={`Quitar filtro ${label}`}
            onClick={() => onRemove(filter)}
          >
            {label}
            <X className="size-3.5" aria-hidden="true" />
          </Button>
        )
      })}
      <Button type="button" size="sm" variant="ghost" onClick={onClear}>
        <Eraser data-icon="inline-start" /> Limpiar
      </Button>
    </div>
  )
}
