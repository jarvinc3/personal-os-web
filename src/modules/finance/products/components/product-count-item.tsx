"use client"

import type { LucideIcon } from "lucide-react"

import {
  countLabel,
  type FinanceCountNoun,
} from "@/src/modules/finance/shared/lib/catalog/count-label"

export type ProductCountItemProps = {
  icon: LucideIcon
  count: number
  noun: FinanceCountNoun
  compact?: boolean
}

export function ProductCountItem({
  icon: Icon,
  count,
  noun,
  compact = false,
}: ProductCountItemProps) {
  const label = countLabel(count, noun)
  return (
    <span className="inline-flex items-center gap-1.5" title={label}>
      <Icon
        className={compact ? "size-3.5 shrink-0" : "size-5 shrink-0"}
        aria-hidden
      />
      <span aria-hidden>{count}</span>
      <span className="sr-only">{label}</span>
    </span>
  )
}
