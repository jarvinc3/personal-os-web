"use client"

import { CategoryCard } from "@/src/modules/finance/shared/components/category-card"
import {
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import type { WeeklySummary } from "@/src/modules/finance/dashboard/hooks/use-weekly-summary"

type WeeklySummaryCategoriesProps = {
  categories: WeeklySummary["topCategories"]
  display: FinanceMoneyDisplay
}

export function WeeklySummaryCategories({
  categories,
  display,
}: WeeklySummaryCategoriesProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {categories.map((category) => (
        <CategoryCard
          key={category.name}
          name={category.name}
          icon={category.icon}
          color={category.color}
          isSystem={false}
          amount={formatFinanceMoney(category.total, display)}
          variant="chip"
        />
      ))}
    </div>
  )
}
