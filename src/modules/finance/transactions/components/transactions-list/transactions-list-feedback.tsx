"use client"

import {
  financeErrorMessage,
  financeLoadErrorMessage,
} from "@/src/modules/finance/shared/lib/query/finance-error"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { EraserIcon, SlidersHorizontalIcon } from "lucide-react"

type LoadFailure = {
  failed: boolean
  error: unknown
  retrying: boolean
}

type TransactionsListFeedbackProps = {
  timeline: LoadFailure
  commitments: LoadFailure
  skeleton: boolean
  noFilteredMovements: boolean
  onClearFilters: () => void
  onRetryTimeline: () => void
  onRetryCommitments: () => void
}

/**
 * Lo que la lista muestra antes de pintar los meses: fallos, esqueleto de la
 * primera carga y el vacío cuando los filtros no dejan movimientos.
 */
export function TransactionsListFeedback({
  timeline,
  commitments,
  skeleton,
  noFilteredMovements,
  onClearFilters,
  onRetryTimeline,
  onRetryCommitments,
}: TransactionsListFeedbackProps) {
  return (
    <>
      {timeline.failed ? (
        <ErrorState
          message={financeLoadErrorMessage(timeline.error)}
          onRetry={onRetryTimeline}
          isRetrying={timeline.retrying}
        />
      ) : null}

      {commitments.failed ? (
        <ErrorState
          message={financeErrorMessage(commitments.error)}
          onRetry={onRetryCommitments}
          isRetrying={commitments.retrying}
        />
      ) : null}

      {skeleton ? (
        <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      ) : null}

      {noFilteredMovements ? (
        <Empty className="py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SlidersHorizontalIcon />
            </EmptyMedia>
            <EmptyTitle>No hay movimientos con estos filtros</EmptyTitle>
            <EmptyDescription>
              Prueba a cambiar los filtros o límpialos para ver todos los
              movimientos.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button type="button" variant="outline" onClick={onClearFilters}>
              <EraserIcon aria-hidden="true" />
              Limpiar filtros
            </Button>
          </EmptyContent>
        </Empty>
      ) : null}
    </>
  )
}
