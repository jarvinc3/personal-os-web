"use client"

import { MerchantCard } from "@/src/modules/finance/merchants"
import type { MerchantCardCategory } from "@/src/modules/finance/merchants"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCategory,
  FinanceRecurringPattern,
} from "@/src/modules/finance/shared/types/entities.types"
import { recurringFrequencyLabel } from "@/src/modules/finance/subscriptions/lib/recurring-display"

type RecurringPatternCardProps = {
  pattern: FinanceRecurringPattern
  categories: readonly FinanceCategory[]
  display: FinanceMoneyDisplay
}

function patternCategory(
  pattern: FinanceRecurringPattern,
  categories: readonly FinanceCategory[]
): MerchantCardCategory | null {
  const category = categories.find((item) => item.id === pattern.categoryId)
  if (!category) {
    return null
  }
  return { name: category.name, icon: category.icon, color: category.color }
}

/** Recurrente detectado con la card de comercio y su acción (#286). */
export function RecurringPatternCard({
  pattern,
  categories,
  display,
}: RecurringPatternCardProps) {
  return (
    <MerchantCard
      merchant={{ name: pattern.merchantName, logoUrl: pattern.logoUrl }}
      category={patternCategory(pattern, categories)}
      display={display}
      variant="compact"
      footer={
        <span className="min-w-0 truncate text-xs text-muted-foreground">
          <Money
            value={pattern.avgAmount}
            display={{ ...display, currency: pattern.currency }}
          />{" "}
          · {recurringFrequencyLabel(pattern.frequency).toLowerCase()}
        </span>
      }
    />
  )
}
