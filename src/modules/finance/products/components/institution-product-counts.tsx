"use client"

import {
  CreditCardIcon,
  HandCoinsIcon,
  LandmarkIcon,
  type LucideIcon,
} from "lucide-react"

import { ProductCountItem } from "@/src/modules/finance/products/components/product-count-item"
import type { InstitutionCardCounts } from "@/src/modules/finance/products/lib/institution-card"
import type { FinanceCountNoun } from "@/src/modules/finance/shared/lib/catalog/count-label"
import { cn } from "@/src/shared/lib/utils"

type InstitutionCountItem = {
  key: string
  icon: LucideIcon
  count: number
  noun: FinanceCountNoun
}

function countItems(counts: InstitutionCardCounts): InstitutionCountItem[] {
  const items: InstitutionCountItem[] = [
    {
      key: "accounts",
      icon: LandmarkIcon,
      count: counts.accounts,
      noun: "account",
    },
  ]
  if (counts.cards !== undefined) {
    items.push({
      key: "cards",
      icon: CreditCardIcon,
      count: counts.cards,
      noun: "card",
    })
  }
  if (counts.loans !== undefined) {
    items.push({
      key: "loans",
      icon: HandCoinsIcon,
      count: counts.loans,
      noun: "loan",
    })
  }
  return items
}

type InstitutionProductCountsProps = {
  counts: InstitutionCardCounts
  compact?: boolean
}

export function InstitutionProductCounts({
  counts,
  compact = false,
}: InstitutionProductCountsProps) {
  return (
    <div
      className={cn(
        "flex items-center font-semibold text-white tabular-nums",
        compact ? "gap-2 text-xs" : "gap-3 text-base"
      )}
    >
      {countItems(counts).map((item, index) => (
        <span key={item.key} className="flex items-center gap-2">
          {index > 0 ? (
            <span className={cn("w-px bg-white/40", compact ? "h-3" : "h-4")} />
          ) : null}
          <ProductCountItem
            icon={item.icon}
            count={item.count}
            noun={item.noun}
            compact={compact}
          />
        </span>
      ))}
    </div>
  )
}
