"use client"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCategory,
  FinanceRecurringPattern,
} from "@/src/modules/finance/shared/types/entities.types"
import { EntityActionRow } from "@/src/modules/finance/shared/components/entity-action-row"
import { RecurringPatternCard } from "@/src/modules/finance/subscriptions/components/recurring/recurring-pattern-card"
import { buildRecurringPatternOptions } from "@/src/modules/finance/subscriptions/components/recurring/recurring-pattern-options"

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
  const options = buildRecurringPatternOptions({
    status: pattern.status,
    busy: isConfirming || isDismissing,
    actions: { onConfirm, onDismiss },
  })

  return (
    <EntityActionRow options={options}>
      <RecurringPatternCard
        pattern={pattern}
        categories={categories}
        display={display}
      />
    </EntityActionRow>
  )
}
