"use client"

import { CheckIcon, XIcon } from "lucide-react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCategory,
  FinanceRecurringPattern,
} from "@/src/modules/finance/shared/types/entities.types"
import { RecurringPatternCard } from "@/src/modules/finance/subscriptions/components/recurring/recurring-pattern-card"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"

type DetectedPatternRowProps = {
  pattern: FinanceRecurringPattern
  categories: FinanceCategory[]
  display: FinanceMoneyDisplay
  isConfirming: boolean
  isDismissing: boolean
  onConfirm: () => void
  onDismiss: () => void
}

export function DetectedPatternRow({
  pattern,
  categories,
  display,
  isConfirming,
  isDismissing,
  onConfirm,
  onDismiss,
}: DetectedPatternRowProps) {
  return (
    <RecurringPatternCard
      pattern={pattern}
      categories={categories}
      display={display}
      actions={
        <>
          <Button
            type="button"
            size="sm"
            disabled={isConfirming}
            onClick={onConfirm}
          >
            {isConfirming ? (
              <Spinner className="size-4" />
            ) : (
              <CheckIcon className="size-4 shrink-0" />
            )}
            Confirmar
          </Button>
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label="Descartar"
            disabled={isDismissing}
            onClick={onDismiss}
          >
            <XIcon className="size-4 shrink-0" />
          </Button>
        </>
      }
    />
  )
}
