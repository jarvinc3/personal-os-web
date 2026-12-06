import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import type {
  ActiveReviewFilter,
  ReviewQueueFilters,
} from "@/src/modules/intelligence/lib/review/review-queue-filters"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Check, CheckCircle2, Eraser, ListFilter } from "lucide-react"

import { describeActiveFilters } from "./ai-evidence-filter-labels"

type ReviewQueueEmptyProps = {
  filters: ReviewQueueFilters
  activeFilters: ActiveReviewFilter[]
  onClear: () => void
}

export function ReviewQueueEmpty({
  filters,
  activeFilters,
  onClear,
}: ReviewQueueEmptyProps) {
  const formatLocale = useFormatLocale()

  if (activeFilters.length) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ListFilter aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>Sin correos con estos filtros</EmptyTitle>
          <EmptyDescription>
            {describeActiveFilters(activeFilters, formatLocale)}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button type="button" variant="outline" onClick={onClear}>
            <Eraser data-icon="inline-start" /> Limpiar filtros
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return filters.tab === "reviewed" ? (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CheckCircle2 aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>Aún no hay correos revisados</EmptyTitle>
        <EmptyDescription>
          Los correos que confirmes, corrijas o rechaces aparecerán aquí con su
          estado.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  ) : (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Check aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>La cola está al día</EmptyTitle>
        <EmptyDescription>
          Los mensajes nuevos aparecerán aquí para revisión.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
