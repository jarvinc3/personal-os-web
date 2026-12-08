"use client"

import { LandmarkIcon } from "lucide-react"

import {
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceBankCharges } from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"

type BankChargeMonthsProps = {
  charges: FinanceBankCharges
  year: string
  maxMonth: number
  display: FinanceMoneyDisplay
  magnitude: (amount: string) => number
}

export function BankChargeMonths({
  charges,
  year,
  maxMonth,
  display,
  magnitude,
}: BankChargeMonthsProps) {
  return (
    <SummarySection
      title={`Total ${year}`}
      icon={LandmarkIcon}
      right={
        <span className="text-sm font-semibold tabular-nums">
          {formatFinanceMoney(magnitude(charges.total), display)}
        </span>
      }
    >
      <div className="flex flex-col gap-2 px-2 py-1">
        {charges.byMonth.map((month) => (
          <div key={month.month} className="flex items-center gap-2">
            <span className="w-16 shrink-0 text-xs text-muted-foreground">
              {month.month}
            </span>
            <span
              className="h-2 rounded-full bg-primary/70"
              style={{
                width: `${Math.max(4, (magnitude(month.total) / maxMonth) * 100)}%`,
              }}
            />
            <span className="ml-auto text-xs font-medium tabular-nums">
              {formatFinanceMoney(magnitude(month.total), display)}
            </span>
          </div>
        ))}
      </div>
    </SummarySection>
  )
}
