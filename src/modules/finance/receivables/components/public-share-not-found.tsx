"use client"

import { LinkIcon } from "lucide-react"

import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"

type PublicShareNotFoundProps = {
  notFound: boolean
  error: unknown
  onRetry: () => void
  isRetrying: boolean
}

export function PublicShareNotFound({
  notFound,
  error,
  onRetry,
  isRetrying,
}: PublicShareNotFoundProps) {
  if (notFound) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <LinkIcon />
          </EmptyMedia>
          <EmptyTitle>Este link ya no está disponible</EmptyTitle>
          <EmptyDescription>
            Puede que se haya revocado o vencido. Pídele a quien te lo compartió
            que genere uno nuevo.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }
  return (
    <ErrorState
      message={financeLoadErrorMessage(error)}
      onRetry={onRetry}
      isRetrying={isRetrying}
    />
  )
}
