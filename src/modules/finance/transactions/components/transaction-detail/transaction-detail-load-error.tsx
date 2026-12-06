"use client"

import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"

type TransactionDetailLoadErrorProps = {
  error: unknown
  isFetching: boolean
  onRetry: () => void
}

/** Error al refrescar el detalle; el movimiento ya cargado sigue visible. */
export function TransactionDetailLoadError({
  error,
  isFetching,
  onRetry,
}: TransactionDetailLoadErrorProps) {
  if (!error) {
    return null
  }

  return (
    <div className="mb-3">
      <ErrorState
        message={financeLoadErrorMessage(error)}
        onRetry={onRetry}
        isRetrying={isFetching}
      />
    </div>
  )
}
