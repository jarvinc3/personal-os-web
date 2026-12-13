"use client"

import {
  financeErrorMessage,
  financeLoadErrorMessage,
} from "@/src/modules/finance/shared/lib/query/finance-error"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

type LoadFailure = {
  failed: boolean
  error: unknown
  retrying: boolean
}

type TransactionsListFeedbackProps = {
  timeline: LoadFailure
  commitments: LoadFailure
  skeleton: boolean
  onRetryTimeline: () => void
  onRetryCommitments: () => void
}

/**
 * Lo que la lista muestra antes de pintar los meses: el fallo del timeline, el
 * de los compromisos programados y el esqueleto de la primera carga.
 */
export function TransactionsListFeedback({
  timeline,
  commitments,
  skeleton,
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
    </>
  )
}
