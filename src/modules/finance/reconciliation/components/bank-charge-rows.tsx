"use client"

import type { LucideIcon } from "lucide-react"

import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"

export type BankChargeRow = {
  key: string
  label: string
  total: string
}

type BankChargeRowsProps = {
  title: string
  icon: LucideIcon
  rows: readonly BankChargeRow[]
  display: FinanceMoneyDisplay
  magnitude: (amount: string) => number
}

export function BankChargeRows({
  title,
  icon,
  rows,
  display,
  magnitude,
}: BankChargeRowsProps) {
  return (
    <SummarySection title={title} icon={icon}>
      {rows.map((row, index) => (
        <Item
          key={row.key}
          variant="plain"
          className={cn(
            "px-3",
            !(index === rows.length - 1) && "border-b border-border/60"
          )}
        >
          <ItemContent>
            <ItemTitle>{row.label}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <span className="text-sm font-semibold tabular-nums">
              <Money value={magnitude(row.total)} display={display} />
            </span>
          </ItemActions>
        </Item>
      ))}
    </SummarySection>
  )
}
