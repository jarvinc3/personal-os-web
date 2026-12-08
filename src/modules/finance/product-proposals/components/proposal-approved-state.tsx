"use client"

import { ArrowLeftIcon, Link2Icon } from "lucide-react"

import { SummarySection } from "@/src/shared/components/data-display/summary"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"

type ProposalApprovedStateProps = {
  isApproving: boolean
  approvalError: string | null
  retryId: string | null
  onApprove: (productId: string) => void
  onBack: () => void
}

export function ProposalApprovedState({
  isApproving,
  approvalError,
  retryId,
  onApprove,
  onBack,
}: ProposalApprovedStateProps) {
  return (
    <SummarySection title="Aprobación" icon={Link2Icon}>
      {isApproving ? (
        <p className="flex items-center gap-2 px-1 text-sm text-muted-foreground">
          <Spinner className="size-4" />
          Aprobando el producto…
        </p>
      ) : null}
      {approvalError ? (
        <ErrorState
          message={approvalError}
          onRetry={() => {
            if (retryId) {
              onApprove(retryId)
            }
          }}
          isRetrying={isApproving}
        />
      ) : null}
      {approvalError ? (
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={onBack}
        >
          <ArrowLeftIcon className="size-4 shrink-0" aria-hidden />
          Volver a propuestas
        </Button>
      ) : null}
    </SummarySection>
  )
}
